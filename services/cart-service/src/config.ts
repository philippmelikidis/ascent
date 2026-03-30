export const config = {
    port: parseInt(process.env.PORT || '6060', 10),
    instanceId: process.env.INSTANCE_ID || 'cart-local',
};
