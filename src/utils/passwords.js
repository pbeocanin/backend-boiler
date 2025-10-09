import bcrypt from "bcryptjs";

export async function hashPassword(plain) {
    return bcrypt.hash(plain, 10);
}
