import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Kepatuhan Permenkop UKM No. 8/2021 & No. 8/2023: KODRATI adalah Koperasi Pemasaran Multi Pihak dan tidak membuka pos tabungan bebas tarik ala perbankan. Gunakan halaman Iuran & Simpanan untuk Simpanan Pokok dan Simpanan Wajib.",
    },
    { status: 400 }
  );
}
