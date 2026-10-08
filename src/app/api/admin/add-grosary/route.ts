import { auth } from "@/auth";
import { uploadImage } from "@/lib/cloudinary";
import connectionDb from "@/lib/db";
import Grocery from "@/models/grosary.model";


export async function POST(req: Request) {
    try {
        await connectionDb();
        const session = await auth();

        if (session?.user?.role !== 'ADMIN') {
            return new Response(JSON.stringify({ message: 'Unauthorized' }), { status: 401 });
        }

        const formData = await req.formData();
        const name = formData.get('name') as string;
        const quantity = parseInt(formData.get('quantity') as string, 10);
        const price = parseFloat(formData.get('price') as string);
        const category = formData.get('category') as string;
        const imageFile = formData.get('image') as Blob | null;
        let image_url;
        if (imageFile) {
            image_url = await uploadImage(imageFile);
        }
        const groceryData = await Grocery.create({
            name,
            quantity,
            price,
            category,
            image: image_url || '',
        });
        return new Response(JSON.stringify({ message: 'Grocery added successfully', grocery: groceryData }), { status: 201 });
    }
    catch (error) {
        console.error('Error in POST /api/admin/add-grosary:', error);
        return new Response(JSON.stringify({ message: 'Internal Server Error' }), { status: 500 });
    }
}