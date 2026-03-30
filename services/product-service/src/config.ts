export const config = {
    port: parseInt(process.env.PORT || '5001', 10),
    instanceId: process.env.INSTANCE_ID || 'product-local',
    mysql: {
        host: process.env.MYSQL_HOST || 'localhost',
        port: parseInt(process.env.MYSQL_PORT || '3306', 10),
        user: process.env.MYSQL_USER || 'ascent',
        password: process.env.MYSQL_PASSWORD || 'ascent_dev_2024',
        database: process.env.MYSQL_DATABASE || 'ascent_products',
    },
};
