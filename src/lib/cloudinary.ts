import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
    cloud_name: process.env.MY_CLOUD_NAME,
    api_key: process.env.MY_API_KEY,
    api_secret: process.env.MY_API_SECRET
});

const uploadImage = async (filePath: Blob): Promise<string> => {
    try {
        if (!filePath) {
            throw new Error('File path is required for image upload');
        }

        const arrayBuffer = await filePath.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        return await new Promise<string>((resolve, reject) => {
            const upload = cloudinary.uploader.upload_stream(
                { resource_type: 'auto' },
                (error, result) => {
                    if (error) {
                        reject(error);
                        return;
                    }

                    resolve(result?.secure_url || '');
                }
            );

            upload.end(buffer);
        });
    } catch (error) {
        console.error('Error uploading image to Cloudinary:', error);
        throw new Error('Image upload failed');
    }
};

export { uploadImage }; 