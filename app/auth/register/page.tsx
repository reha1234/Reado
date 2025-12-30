import { Metadata } from "next";
import RegisterForm from "../../../components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Daftar - Aplikasi Anda",
  description: "Buat akun baru untuk aplikasi Anda",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
