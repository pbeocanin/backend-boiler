const prisma = require("../prismaClient");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const { DateTime } = require("luxon");
const axios = require("axios");

const { getSignedUrlForFile } = require("./s3Service");
const { generatePublicId } = require ('../utils/generatePublicId')
const { sendMail } = require('../utils/mailer');
const { randomToken } = require('../utils/tokens');
const { hashPassword } = require('../utils/passwords');


const APP_URL = process.env.APP_URL || 'http://localhost:3000';
const TTL_MIN = Number(30);



const getUserById = async (requestedUserId, requesterId, requesterRole) => {
    if (requesterId === requestedUserId) {
        const [user, pendingChange] = await Promise.all([
            prisma.user.findUnique({
                where: { id: requestedUserId },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,

                },
            }),
        ]);
        if (!user) return null;
        return user
    }
    return null;
};




module.exports = {
    getUserById,
};
