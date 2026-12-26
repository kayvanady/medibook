import connectDb from "@/configs/db";
import Otpverification from "@/models/Otpverification";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const formatPhone = (phone) => /^09\d{9}$/.test(phone);

export async function POST(req, { params }) {
  try {
    const { phone, otp } = await req.json();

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

    await connectDb();

    const otpVerification = await Otpverification.findOne({ phone });
    const otpCode = otpVerification.code;
    const currentTime = new Date().getTime();
    const expiredOtp = currentTime > otpVerification.expiresAt;

    if (expiredOtp) {
      return NextResponse.json(
        { success: false, message: "Otp code expired" },
        { sstatus: 400 },
      );
    }

    if (!otp || otp !== otpCode) {
      return NextResponse.json(
        { success: false, message: "Invalid OTP" },
        { sstatus: 400 },
      );
    }

    let user = await User.findOne({ phone });

    if (!user) {
      await User.create({
        phone,
        isPhoneVerified: true,
        isProfileComplete: false,
      });
    }

    const consumedOtp = await Otpverification.findOneAndDelete({ phone });

    const tokenPayload = {
      userId: user._id.toString(),
      role: user.role,
      phone: user.phone,
    };

    const accessToken = jwt.sign(
      tokenPayload,
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "30d" },
    );
    const refreshToken = jwt.sign(
      tokenPayload,
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "30d" },
    );

    user.refreshToken = refreshToken;
    await user.save();

    const cookieStore = await cookies();
    cookieStore.set("accessToken", accessToken, {
      httpOnly: true,
      maxAge: 60 * 15,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    cookieStore.set("refreshToken", refreshToken, {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 30,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return NextResponse.json(
      { success: true, message: "Welcome!!", user },
      { status: 200 },
    );
  } catch (err) {
    console.error(err.message);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
