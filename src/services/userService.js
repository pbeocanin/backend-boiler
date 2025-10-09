const prisma = require("../prismaClient");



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
