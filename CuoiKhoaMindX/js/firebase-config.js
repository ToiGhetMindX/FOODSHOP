import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";
import { getFirestore, collection, getDocs, addDoc } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCX7cx7WrSjawzZaHmGNvxVThrzMoU20lI",
    authDomain: "food-market-aa63f.firebaseapp.com",
    projectId: "food-market-aa63f",
    storageBucket: "food-market-aa63f.firebasestorage.app",
    messagingSenderId: "492589522081",
    appId: "1:492589522081:web:42f58e8eb867438701e4e0",
    measurementId: "G-X6W9L7N0VT"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const initialFoods = [
    // --- ĐỒ ĂN NHANH (fast-food) ---
    {
        name: "Burger Gà Phô Mai Giòn Rụm", category: "fast-food", price: 45000,
        img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
        ingredients: "Vỏ bánh mì tròn, phi-lê gà chiên xù, phô mai lát, xà lách, sốt mayonnaise.",
        reviews: [{ user: "Gia Bảo", rating: 5, comment: "Gà giòn rụm, phô mai béo ngấy ăn rất cuốn." }]
    },
    {
        name: "Khoai Tây Chiên Lắc Phô Mai", category: "fast-food", price: 30000,
        img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80",
        ingredients: "Khoai tây cắt thanh chiên giòn vàng đều, phủ bột phô mai thơm lừng.",
        reviews: [{ user: "Hạnh Nguyên", rating: 4.8, comment: "Khoai giòn, bột phô mai nhiều đậm đà." }]
    },
    {
        name: "Gà Rán Sốt Cay Hàn Quốc", category: "fast-food", price: 65000,
        img: "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=600&q=80",
        ingredients: "Đùi gà góc phần tư chiên giòn, áo đều lớp sốt ớt cay ngọt Hàn Quốc và mè rang.",
        reviews: [{ user: "Đức Huy", rating: 5, comment: "Sốt cay cay ngọt ngọt đúng chuẩn vị." }]
    },
    {
        name: "Pizza Bò Bằm Phô Mai Mozzarella", category: "fast-food", price: 120000,
        img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
        ingredients: "Đế bánh nướng giòn, thịt bò bằm sốt cà chua, hành tây, ngô ngọt và đẫm phô mai kéo sợi.",
        reviews: [{ user: "Minh Thư", rating: 4.9, comment: "Phô mai kéo sợi nhiều, đế bánh thơm ngon." }]
    },
    {
        name: "Hot Dog Xúc Xích Phô Mai", category: "fast-food", price: 35000,
        img: "https://images.unsplash.com/photo-1619740455993-9e612b1af08a?auto=format&fit=crop&w=600&q=80",
        ingredients: "Xúc xích Đức lớn bao bởi lớp bột mì béo ngậy chiên vàng, nhân phô mai chảy.",
        reviews: [{ user: "Quốc Anh", rating: 4.5, comment: "Ăn nóng lúc mới chiên ra rất ngon." }]
    },
    {
        name: "Burger Bò Phô Mai Trứng Ốp La", category: "fast-food", price: 55000,
        img: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80",
        ingredients: "Thịt bò nướng vỉ thơm lừng, trứng ốp la lòng đào, phô mai lát và sốt đặc biệt.",
        reviews: [{ user: "Vĩnh Khang", rating: 4.7, comment: "Trứng lòng đào béo ngậy kết hợp thịt bò tuyệt vời." }]
    },
    {
        name: "Gà Viên Chiên Giòn Xù", category: "fast-food", price: 40000,
        img: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=80",
        ingredients: "Thịt gà xay nhuyễn tẩm bột chiên giòn chấm kèm tương ớt hoặc sốt mayonnaise.",
        reviews: [{ user: "Thanh Trúc", rating: 4.6, comment: "Món tủ của mấy đứa nhỏ ở nhà." }]
    },
    {
        name: "Bánh Mì Kẹp Xúc Xích Phô Mai Đút Lò", category: "fast-food", price: 38000,
        img: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bánh mì baguette dài, xúc xích Đức, bơ tỏi và phô mai đút lò nướng vàng.",
        reviews: [{ user: "Hoài Nam", rating: 4.4, comment: "Bánh mì thơm mùi bơ tỏi giòn rụm." }]
    },
    {
        name: "Sandwich Kẹp Thịt Nguội Phô Mai", category: "fast-food", price: 32000,
        img: "https://images.unsplash.com/photo-1539252554453-80ab65ce3586?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bánh sandwich nướng giòn, thịt nguội Ý, phô mai lát và xà lách tươi.",
        reviews: [{ user: "Lan Phương", rating: 4.5, comment: "Bữa sáng nhanh gọn và đầy đủ năng lượng." }]
    },
    {
        name: "Bánh Khoai Tây Nghiền Sốt Gravy", category: "fast-food", price: 35000,
        img: "https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=600&q=80",
        ingredients: "Khoai tây luộc nghiền mịn nhuyễn phủ sốt thịt đậm đà (Gravy).",
        reviews: [{ user: "Huy Hoàng", rating: 4.8, comment: "Khoai mịn màng, sốt thơm ngon lạ miệng." }]
    },

    // --- NƯỚC UỐNG (drink) ---
    {
        name: "Trà Sữa Trân Châu Đường Đen", category: "drink", price: 35000,
        img: "https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=600&q=80",
        ingredients: "Trà đen, sữa tươi, trân châu đen dẻo dai nấu sốt đường đen.",
        reviews: [{ user: "Thanh Hằng", rating: 5, comment: "Trân châu dẻo, trà thơm mùi sữa." }]
    },
    {
        name: "Trà Đào Cam Sả Tươi Mát", category: "drink", price: 40000,
        img: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80",
        ingredients: "Trà Ô long thanh mát, đào miếng giòn ngọt, cam tươi và sả đập dập thơm.",
        reviews: [{ user: "Mỹ Linh", rating: 4.9, comment: "Giải khát cực tốt vào ngày nắng nóng." }]
    },
    {
        name: "Cà Phê Sữa Đá Truyền Thống", category: "drink", price: 25000,
        img: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
        ingredients: "Cà phê nguyên chất rang xay pha phin đậm đặc kết hợp sữa đặc có đường.",
        reviews: [{ user: "Hữu Toàn", rating: 5, comment: "Đậm đà hương vị cà phê Việt Nam truyền thống." }]
    },
    {
        name: "Sinh Tố Bơ Sữa Tươi Béo Ngậy", category: "drink", price: 45000,
        img: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bơ sáp tươi chín cây xay nhuyễn cùng sữa đặc và sữa tươi.",
        reviews: [{ user: "Ngọc Mai", rating: 4.8, comment: "Bơ đặc sánh, thơm ngậy tự nhiên rất ngon." }]
    },
    {
        name: "Nước Ép Cam Tươi Nguyên Chất", category: "drink", price: 38000,
        img: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80",
        ingredients: "Cam vàng tươi vắt nguyên chất bổ sung lượng lớn vitamin C.",
        reviews: [{ user: "Tuấn Kiệt", rating: 4.6, comment: "Nước ép nguyên chất, vị chua ngọt tự nhiên." }]
    },
    {
        name: "Trà Xanh Sữa Matcha Nhật Bản", category: "drink", price: 42000,
        img: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bột trà xanh Matcha nguyên chất xứ Nhật kết hợp sữa tươi thơm mát.",
        reviews: [{ user: "Bảo Trân", rating: 4.7, comment: "Hương vị matcha đậm đà, không bị ngọt gắt." }]
    },
    {
        name: "Nước Mát Hạt Chia Sâm Bí Đao", category: "drink", price: 25000,
        img: "https://images.unsplash.com/photo-1546171753-97d7676e0301?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bí đao khô nấu cùng lá dứa, thừng mực và hạt chia giàu dinh dưỡng.",
        reviews: [{ user: "Vân Anh", rating: 4.5, comment: "Thức uống giải nhiệt thanh lọc cơ thể rất tốt." }]
    },
    {
        name: "Soda Blue Hawaii Sảng Khoái", category: "drink", price: 35000,
        img: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
        ingredients: "Nước soda sủi bọt, siro curacao xanh mát kết hợp chanh tươi.",
        reviews: [{ user: "Quang Huy", rating: 4.4, comment: "Màu sắc đẹp mắt, uống sảng khoái cực kỳ." }]
    },
    {
        name: "Sữa Chua Dầm Trái Cây Tươi", category: "drink", price: 40000,
        img: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80",
        ingredients: "Sữa chua nhà làm dẻo mịn kết hợp xoài, dưa hấu, thanh long cắt hạt lựu.",
        reviews: [{ user: "Kim Chi", rating: 4.9, comment: "Trái cây tươi ngon, sữa chua chua ngọt vừa miệng." }]
    },
    {
        name: "Cà Phê Muối Đặc Sản Huế", category: "drink", price: 32000,
        img: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80",
        ingredients: "Cà phê phin kết hợp lớp kem sữa đánh bông mặn nhẹ vị muối.",
        reviews: [{ user: "Khánh Linh", rating: 5, comment: "Vị mặn béo hòa quyện cà phê đậm đà cực kỳ cuốn." }]
    },

    // --- ĐỒ ĂN KHÔ (dry-food) - ĐÃ ĐƯỢC GHÉP CHUẨN XÁC HÌNH ẢNH ---
    {
        name: "Bánh Tráng Trộn Sate Tắc Đặc Biệt", category: "dry-food", price: 25000,
        img: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bánh tráng cắt sợi, xoài chua, khô bò xé sợi, trứng cút, sa tế cay và tắc.",
        reviews: [{ user: "Thảo Vy", rating: 4.9, comment: "Đậm đà cay cay chua ngọt ăn hoài không ngán." }]
    },
    {
        name: "Khô Gà Lá Chanh Sấy Giòn", category: "dry-food", price: 45000,
        img: "https://images.unsplash.com/photo-1607305387299-a3d9611cd469?auto=format&fit=crop&w=600&q=80",
        ingredients: "Thịt ức gà xé sợi sấy khô cùng lá chanh tươi và ớt hiểm thơm phức.",
        reviews: [{ user: "Mạnh Hùng", rating: 4.8, comment: "Khô gà thấm vị, thơm mùi lá chanh sấy giòn rụm." }]
    },
    {
        name: "Cơm Cháy Chà Bông Sốt Nước Mắm", category: "dry-food", price: 35000,
        img: "https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&w=600&q=80",
        ingredients: "Cơm cháy giòn rụm rưới sốt mắm ớt đậm đà phủ đầy chà bông heo chất lượng.",
        reviews: [{ user: "Hồng Loan", rating: 4.7, comment: "Cơm cháy giòn tan, chà bông nhiều không bị vụn." }]
    },
    {
        name: "Bánh Tráng Cuốn Sốt Me Xứ Tây Ninh", category: "dry-food", price: 30000,
        img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bánh tráng phơi sương dẻo cuộn hành phi, đậu phộng chấm sốt me chua ngọt.",
        reviews: [{ user: "Trọng Tấn", rating: 4.6, comment: "Sốt me chua ngọt chấm bánh tráng phơi sương đỉnh." }]
    },
    {
        name: "Đậu Phộng Rang Tỏi Ớt Giòn Rụm", category: "dry-food", price: 20000,
        img: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80",
        ingredients: "Hạt đậu phộng tuyển chọn rang giòn đều tỏi phi thơm và ớt bột.",
        reviews: [{ user: "Bích Ngọc", rating: 4.5, comment: "Hạt đều không bị hôi dầu, thơm mùi tỏi." }]
    },
    {
        name: "Mực Khô Xé Sợi Hấp Nước Dừa", category: "dry-food", price: 65000,
        img: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80",
        ingredients: "Mực khô xé sợi tẩm nước dừa tươi ngọt đậm vị thơm ngon.",
        reviews: [{ user: "Đình Trọng", rating: 4.9, comment: "Mực ngọt vị dừa, mềm dai nhắm bia tuyệt cú mèo." }]
    },
    {
        name: "Bánh Pía Sầu Riêng Trứng Muối", category: "dry-food", price: 40000,
        img: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
        ingredients: "Lớp vỏ ngàn lớp mỏng mịn, nhân đậu xanh sầu riêng tươi và trứng muối.",
        reviews: [{ user: "Yến Nhi", rating: 4.8, comment: "Thơm nức mùi sầu riêng, trứng muối bùi béo." }]
    },
    {
        name: "Bánh Gạo Lứt Ốc Quế Sấy Khô Giòn", category: "dry-food", price: 30000,
        img: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=600&q=80",
        ingredients: "Gạo lứt huyết rồng sấy giòn định hình dạng ống quế giàu dinh dưỡng.",
        reviews: [{ user: "Minh Quân", rating: 4.4, comment: "Ăn vặt healthy không sợ béo." }]
    },
    {
        name: "Snack Da Cá Sốt Trứng Muối", category: "dry-food", price: 50000,
        img: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=80",
        ingredients: "Da cá basa phi lê sấy giòn rụm áo đẫm sốt trứng muối thơm ngậy.",
        reviews: [{ user: "Thùy Linh", rating: 4.7, comment: "Giòn rụm thơm ngậy vị trứng muối nguyên chất." }]
    },
    {
        name: "Mít Sấy Giòn Chân Không", category: "dry-food", price: 35000,
        img: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80",
        ingredients: "Những múi mít tươi chín cây sấy chân không giữ nguyên độ ngọt giòn.",
        reviews: [{ user: "Gia Hân", rating: 4.6, comment: "Mít giòn tan, ngọt tự nhiên không đường hóa học." }]
    },

    // --- ĐỒ ĂN NƯỚC (soup) ---
    {
        name: "Phở Bò Đặc Biệt Tái Chín", category: "soup", price: 55000,
        img: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bánh phở tươi, thịt bò tái/chín mềm, hành ngò, nước dùng hầm xương 24h.",
        reviews: [{ user: "Minh Tuấn", rating: 5, comment: "Nước dùng thanh ngọt tự nhiên, thịt bò nhiều." }]
    },
    {
        name: "Bún Bò Huế Chuẩn Vị Đậm Đà", category: "soup", price: 50000,
        img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bún sợi to, thịt bắp bò, giò heo, chả cua và nước dùng sả ớt sa tế.",
        reviews: [{ user: "Thanh Mai", rating: 4.9, comment: "Đậm đà vị mắm ruốc và sả ớt cay nồng đúng điệu." }]
    },
    {
        name: "Hủ Tiếu Nam Vang Đầy Đủ", category: "soup", price: 48000,
        img: "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=600&q=80",
        ingredients: "Hủ tiếu dai, tôm tươi, thịt bằm, trứng cút, gan heo và nước lèo xương ống.",
        reviews: [{ user: "Hoàng Yến", rating: 4.8, comment: "Nước lèo ngọt thanh, topping tôm thịt ngập tràn." }]
    },
    {
        name: "Mì Hoành Thánh Xá Xíu Thơm Ngon", category: "soup", price: 52000,
        img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80",
        ingredients: "Mì trứng vàng tươi, hoành thánh tôm thịt nhân mềm, thịt xá xíu và cải ngọt.",
        reviews: [{ user: "Huy Cường", rating: 4.7, comment: "Hoành thánh nhân thịt tôm chắc nịch rất ngon." }]
    },
    {
        name: "Bánh Canh Cua Ghẹ Tươi", category: "soup", price: 60000,
        img: "https://images.unsplash.com/photo-1594998893017-36147fc4e05f?auto=format&fit=crop&w=600&q=80",
        ingredients: "Sợi bánh canh bột lọc dai mềm, thịt ghẹ tươi bóc sẵn, chả cá và nước sệt đậm đặc.",
        reviews: [{ user: "Phương Thảo", rating: 4.9, comment: "Nước sệt bánh canh ngọt vị thịt ghẹ tươi sống." }]
    },
    {
        name: "Mì Quảng Trộn Sốt Gà Ta", category: "soup", price: 45000,
        img: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=600&q=80",
        ingredients: "Sợi mì quảng vàng óng, thịt gà ta rim đậm đà, đậu phộng rang và bánh tráng mè.",
        reviews: [{ user: "Trần Nam", rating: 4.6, comment: "Gà ta dai ngon, nước chan đậm đà chuẩn vị Quảng." }]
    },
    {
        name: "Phở Gà Ta Chặt Phile", category: "soup", price: 50000,
        img: "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bánh phở tươi, thịt gà ta luộc vàng ươm cắt lát, lá chanh thái nhỏ thơm.",
        reviews: [{ user: "Kim Ngân", rating: 4.8, comment: "Thịt gà ta da giòn thịt ngọt, nước phở trong vắt." }]
    },
    {
        name: "Bún Riêu Cua Ốc Đồng", category: "soup", price: 45000,
        img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80",
        ingredients: "Bún tươi, gạch cua đồng béo ngéo, ốc nhồi giòn sần sật, cà chua và đậu hũ chiên.",
        reviews: [{ user: "Sỹ Luân", rating: 4.7, comment: "Vị riêu cua đậm đà chua thanh ăn cực kỳ kích thích." }]
    },
    {
        name: "Lẩu Thái Tomyum Hải Sản Chua Cay", category: "soup", price: 150000,
        img: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=600&q=80",
        ingredients: "Nước lẩu Tomyum chua cay chuẩn vị Thái, tôm sú, mực ống, nấm đông cô và rau nhúng.",
        reviews: [{ user: "Hoài Linh", rating: 5, comment: "Nước lẩu chua cay đậm đà, hải sản tươi rói." }]
    },
    {
        name: "Súp Chế Biến Thịt Bò Nấm Hương", category: "soup", price: 35000,
        img: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80",
        ingredients: "Súp sền sệt nấu từ nước hầm xương, thịt bò băm nhỏ, nấm hương và lòng trắng trứng.",
        reviews: [{ user: "Diễm My", rating: 4.5, comment: "Súp nóng hổi ấm bụng, hương vị nấm hương thơm lừng." }]
    }
];

async function seedDatabaseIfNeeded() {
    try {
        const querySnapshot = await getDocs(collection(db, "foods"));
        if (querySnapshot.empty) {
            console.log("Đang khởi tạo lại danh sách đồ ăn khô chuẩn hình ảnh...");
            for (const food of initialFoods) {
                await addDoc(collection(db, "foods"), food);
            }
        }
    } catch (error) {
        console.error("Lỗi đồng bộ Firebase:", error);
    }
}
seedDatabaseIfNeeded();