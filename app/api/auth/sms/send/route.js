import connectDb from "@/configs/db";
import Otpverification from "@/models/Otpverification";
import { NextResponse } from "next/server";

const formatPhone = (phone) => /^09\d{9}$/.test(phone);
export async function POST(req, { params }) {
  try {
    const { phone } = await req.json();

    if (!phone) {
      return NextResponse.json(
        { success: false, message: "Phone number is nessacery" },
        { status: 400 },
      );
    }

    if (!formatPhone(phone)) {
      return NextResponse.json(
        { success: false, message: "Phone number is not valid" },
        { status: 401 },
      );
    }

    const otpCode = Math.floor(Math.random() * 90000 + 10000);
    const expireTime = new Date(Date.now() + 120 * 1000);

    

    

    await connectDb();

    const payload = {
      mobile: phone,
      templateId: process.env.IPPANEL_PATTERN,
      parameters: [{ name: "CODE", value: otpCode }],
    };

    const response = await fetch("https://api.sms.ir/v1/send/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/plain",
        "x-api-key": process.env.IPPANEL_PASS,
      },
      body: JSON.stringify(payload),
    });

    if (response.status !== 200) {
      return NextResponse.json(
        { success: false, message: "Failed sending OTP code" },
        { status: 500 },
      );
    }

    const newOtp = await Otpverification.create({
      phone,
      code: otpCode,
      expiresAt: expireTime,
    });

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (err) {
    console.error(err.message);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
