import bycrypt from 'bcrypt';

export const hashPassword = async (password: string) => {
    const saltRounds = 10;
    const hashedPassword = await bycrypt.hash(password, saltRounds);
    return hashedPassword;
}

export const comparePassword = async (password: string, hash: string) => {
    return await bycrypt.compare(password, hash);
}