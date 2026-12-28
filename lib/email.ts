import "server-only";
import nodemailer from "nodemailer";

type Account = "orders" | "support";

export function isEmail(value: unknown): value is string {
  return typeof value === "string" && value.length <= 254 && /^[^\s<>(),;:@]+@[^\s<>(),;:@]+\.[^\s<>(),;:@]+$/.test(value);
}

function mailbox(account: Account) {
  const user = process.env[account === "orders" ? "SMTP_USER" : "SMTP_SUPPORT_USER"];
  const pass = process.env[account === "orders" ? "SMTP_PASSWORD" : "SMTP_SUPPORT_PASSWORD"];
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  if (!host || !isEmail(user) || !pass || ![465, 587].includes(port)) {
    throw new Error("Email configuration is incomplete");
  }
  return {
    user,
    transport: nodemailer.createTransport({
      host, port, secure: port === 465, requireTLS: port === 587,
      auth: { user, pass },
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
      disableFileAccess: true, disableUrlAccess: true,
    }),
  };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

async function send(account: Account, to: string, subject: string, text: string, replyTo: string) {
  if (!isEmail(to) || !isEmail(replyTo)) throw new Error("Invalid email address");
  const { user, transport } = mailbox(account);
  const result = await transport.sendMail({
    from: { name: "Kurma Luxury", address: user },
    to: { address: to, name: "" }, replyTo: { address: replyTo, name: "" },
    subject: subject.replace(/[\r\n]/g, " "), text,
    html: `<div style="font-family:Georgia,serif;color:#092b20;max-width:640px;margin:auto;padding:32px"><h1>KURMA</h1><div style="white-space:pre-wrap;line-height:1.7">${escapeHtml(text)}</div></div>`,
  });
  if (!result.accepted.length || result.rejected.length) throw new Error("Email recipient rejected");
}

type ConfirmationOrder = {
  orderNumber: string;
  customerName: string | null;
  customerEmail: string | null;
  totalAmount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: string;
  items: { name: string; quantity: number; price: number }[];
};

export async function sendOrderConfirmation(order: ConfirmationOrder) {
  if (order.paymentStatus !== "Paid" && order.paymentMethod !== "Cash on Delivery") return;
  if (!order.customerEmail) return;
  const money = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: order.currency }).format(amount);
  const text = [
    `Hello ${order.customerName || "Valued Patron"},`, "",
    `Thank you for your order. Your order ${order.orderNumber} is confirmed.`, "",
    ...order.items.map((item) => `${item.name} × ${item.quantity} — ${money(item.price * item.quantity)}`),
    "", `Order total: ${money(order.totalAmount)}`,
    `Payment method: ${order.paymentMethod}`,
    order.paymentStatus === "Paid" ? "Payment received." : "Payment is due on delivery.",
    "", "For help with your order, reply to this email.", "Kurma Luxury",
  ].join("\n");
  await send("orders", order.customerEmail, `Order confirmation — ${order.orderNumber}`, text, process.env.SMTP_SUPPORT_USER || "support@kurmaluxury.com");
}

export async function sendContactInquiry(inquiry: {
  id: string; name: string; email: string; phone: string | null;
  company: string | null; message: string; type: string;
}) {
  const text = [
    `New ${inquiry.type.toLowerCase()} inquiry`, `Reference: ${inquiry.id}`,
    `Name: ${inquiry.name}`, `Email: ${inquiry.email}`, `Phone: ${inquiry.phone || "—"}`,
    `Company: ${inquiry.company || "—"}`, "", inquiry.message,
  ].join("\n");
  await send("support", process.env.SMTP_SUPPORT_USER || "support@kurmaluxury.com", `New contact inquiry — ${inquiry.name}`, text, inquiry.email);
}

// Email failures must not turn a saved inquiry or paid order into a failed request.
export async function deliverEmail(kind: string, reference: string, delivery: () => Promise<void>) {
  try {
    await delivery();
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String(error.code) : "EMAIL_FAILED";
    console.error("Email delivery failed", { kind, reference, code });
  }
}
