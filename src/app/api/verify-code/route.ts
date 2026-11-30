import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User.model";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { verifyCode, username } = await req.json();

    const decodedUsername = decodeURIComponent(username);
    const user = await UserModel.findOneAndUpdate(
      {
        username: decodedUsername,
        verifyCode,
        verifyCodeExpire: { $gt: new Date() },
        isVerified: false,
      },
      { $set: { isVerified: true } },
      { new: true, projection: { _id: 1 } }
    );

    if (user) {
      return Response.json(
        {
          success: true,
          message: "Account verified successfully",
        },
        { status: 200 }
      );
    }

    const existingUser = await UserModel.findOne({ username: decodedUsername })
      .select("verifyCode verifyCodeExpire")
      .lean();
    if (!existingUser) {
      return Response.json({ message: "User not found" }, { status: 400 });
    }

    if (
      existingUser.verifyCode === verifyCode &&
      new Date(existingUser.verifyCodeExpire) > new Date()
    ) {
      return Response.json(
        {
          success: true,
          message: "Account verified successfully",
        },
        { status: 200 }
      );
    }

    if (existingUser.verifyCode !== verifyCode) {
      return Response.json(
        {
          success: false,
          message: "invalid verification code",
        },
        { status: 400 }
      );
    }

    return Response.json(
      {
        success: false,
        message: "Verification code expire",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("Verification failed", error);
    return Response.json(
      { message: "Error while verifiying user", success: false },
      { status: 500 }
    );
  }
}
