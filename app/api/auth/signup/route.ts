import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import User from "@/lib/db/models/User";
import { connectDB } from "@/lib/db/connectDB";

function isValidEmail(email: string) {
  const emailRegex =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isStrongPassword(password: string) {
  /**
   * Minimum 8 characters
   * At least 1 uppercase
   * At least 1 lowercase
   * At least 1 number
   * At least 1 special character
   */
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
}


export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const { username, email, password } = body;
    console.log(username,email,password)
    
    if (!username || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (username.length < 6) {
      return NextResponse.json(
        { error: "Username must be at least 6 characters long" },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    if (!isStrongPassword(password)) {
      return NextResponse.json(
        {
          error:
            "Password must be at least 8 characters and include uppercase, lowercase, number, and special character",
        },
        { status: 400 }
      );
    }

  
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 }
      );
    }

   
    const passwordHash = await bcrypt.hash(password, 12);

    
    await User.create({
      name: username,
      email,
      passwordHash,
      role: "user",
    });

    return NextResponse.json(
      { success: true, message: "User registered successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Signup Error:", error);    
    if (error.code === 11000) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
