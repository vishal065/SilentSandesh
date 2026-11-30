import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User.model";
import { SendMailTemplate } from "@/templates/sendOTP-nodemailer";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const data = await req.json();
    const username: string = data.username.toString().toLowerCase();
    const email = data.email.toString().toLowerCase();
    const password = data.password;

    const [existingUserVerifiedByUsername, existingUserByEmail] =
      await Promise.all([
        UserModel.findOne({ username, isVerified: true })
          .select("_id")
          .lean(),
        UserModel.findOne({ email }),
      ]);

    if (existingUserVerifiedByUsername) {
      return Response.json({
        success: false,
        message: "Username already taken",
      }, { status: 409 });
    }

    const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expireDate = new Date();
    expireDate.setHours(expireDate.getHours() + 1);

    if (existingUserByEmail) {
      if (existingUserByEmail.isVerified) {
        return Response.json({
          success: false,
          message: "user already exist with this email",
        }, { status: 409 });
      } else {
        const hashPassword = await bcrypt.hash(password, 10);
        existingUserByEmail.password = hashPassword;
        existingUserByEmail.verifyCode = verifyCode;
        existingUserByEmail.verifyCodeExpire = expireDate;
        await existingUserByEmail.save();
      }
    } else {
      const hashPassword = await bcrypt.hash(password, 10);

      const newUser = new UserModel({
        username,
        email,
        password: hashPassword,
        verifyCode,
        verifyCodeExpire: expireDate,
        isVerified: false,
        isAcceptingMessages: true,
        messages: [],
      });
      await newUser.save();
    }
    //send verification email
    const template = {
      url: "sendOTP-nodemailer.ejs",
      userName: username,
      title: "new",
      OTP: verifyCode,
      hour: 1,
    };
    try {
      await SendMailTemplate(email, template);
    } catch (error) {
      console.error("Failed to send verification email", error);
      return Response.json({
        success: false,
        message: "Failed to send verification email. Please try again later.",
      }, { status: 502 });
    }

    return Response.json({
      success: true,
      message: "user registered successfully. please verify your email",
    }, { status: 201 });
  } catch (error) {
    console.error("failed to Register user", error);
    return Response.json({
      success: false,
      message: "failed to register User",
    }, { status: 500 });
  }
}
