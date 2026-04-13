export const FARMERS = [
  { id: 1, name: "Tariro Moyo",       district: "Mazowe",     phone: "+263 77 123 4567", crops: ["Maize","Milk"],           verified: true,  rating: 4.8, sales: 12, joined: "Jan 2024", avatar: "👨‍🌾" },
  { id: 2, name: "Blessing Ncube",    district: "Mutoko",     phone: "+263 71 987 6543", crops: ["Tomatoes","Peppers"],     verified: true,  rating: 4.5, sales: 8,  joined: "Mar 2024", avatar: "👩‍🌾" },
  { id: 3, name: "Farai Chigumba",    district: "Goromonzi",  phone: "+263 78 456 7890", crops: ["Soya","Sunflower"],       verified: false, rating: 4.2, sales: 5,  joined: "Jun 2024", avatar: "👨‍🌾" },
  { id: 4, name: "Rumbidzai Dube",    district: "Bindura",    phone: "+263 73 321 0987", crops: ["Milk","Beef"],            verified: true,  rating: 4.9, sales: 20, joined: "Nov 2023", avatar: "👩‍🌾" },
  { id: 5, name: "Tafara Mutasa",     district: "Harare",     phone: "+263 77 555 1234", crops: ["Wheat","Maize"],          verified: true,  rating: 4.6, sales: 15, joined: "Feb 2024", avatar: "👨‍🌾" },
  { id: 6, name: "Chido Mapfumo",     district: "Bulawayo",   phone: "+263 71 222 3344", crops: ["Groundnuts","Soya"],      verified: true,  rating: 4.3, sales: 9,  joined: "Apr 2024", avatar: "👩‍🌾" },
];

export const INITIAL_LISTINGS = [
  { id: 1, farmerId: 1, farmer: "Tariro Moyo",    district: "Mazowe",    crop: "Maize",      qty: 500,  unit: "kg", price: 0.45, currency: "USD", harvestDate: "2026-03-20", grade: "A",  status: "available", image: "🌽", description: "Premium white maize, sun-dried and moisture-free. Ideal for both human consumption and animal feed." },
  { id: 2, farmerId: 2, farmer: "Blessing Ncube", district: "Mutoko",    crop: "Tomatoes",   qty: 200,  unit: "kg", price: 1.20, currency: "USD", harvestDate: "2026-03-15", grade: "A",  status: "available", image: "🍅", description: "Fresh ripe tomatoes, hand-picked daily. Perfect for processing or direct market." },
  { id: 3, farmerId: 4, farmer: "Rumbidzai Dube", district: "Bindura",   crop: "Milk",       qty: 1000, unit: "L",  price: 0.80, currency: "USD", harvestDate: "2026-03-13", grade: "A+", status: "available", image: "🥛", description: "Fresh A-grade milk from certified Friesian herd. Daily collection available." },
  { id: 4, farmerId: 3, farmer: "Farai Chigumba", district: "Goromonzi", crop: "Soya",       qty: 800,  unit: "kg", price: 0.60, currency: "USD", harvestDate: "2026-03-25", grade: "B",  status: "available", image: "🫘", description: "Good quality soyabeans suitable for processing. Moisture content within acceptable range." },
  { id: 5, farmerId: 1, farmer: "Tariro Moyo",    district: "Mazowe",    crop: "Maize",      qty: 300,  unit: "kg", price: 0.43, currency: "USD", harvestDate: "2026-04-01", grade: "B",  status: "available", image: "🌽", description: "Grade B maize, suitable for animal feed or blending. Good moisture level." },
  { id: 6, farmerId: 2, farmer: "Blessing Ncube", district: "Mutoko",    crop: "Peppers",    qty: 150,  unit: "kg", price: 1.80, currency: "USD", harvestDate: "2026-03-18", grade: "A",  status: "available", image: "🫑", description: "Fresh green peppers, ideal for restaurants and fresh markets." },
  { id: 7, farmerId: 5, farmer: "Tafara Mutasa",  district: "Harare",    crop: "Wheat",      qty: 2000, unit: "kg", price: 0.55, currency: "USD", harvestDate: "2026-04-10", grade: "A",  status: "available", image: "🌾", description: "High-quality hard wheat suitable for milling. Testing shows 13% protein content." },
  { id: 8, farmerId: 6, farmer: "Chido Mapfumo",  district: "Bulawayo",  crop: "Groundnuts", qty: 400,  unit: "kg", price: 1.10, currency: "USD", harvestDate: "2026-03-28", grade: "A",  status: "available", image: "🥜", description: "Roaster-grade groundnuts, dried and sorted. High oil content." },
];

export const COLD_HUBS = [
  { id: 1, name: "Mazowe AgriHub",      district: "Mazowe",    capacity: 50000, used: 31000, temp: "2–4°C",  slots: 8,  available: 3, priceDay: 0.002, lat: -17.5, lng: 30.9 },
  { id: 2, name: "Mutoko Cold Store",   district: "Mutoko",    capacity: 30000, used: 18000, temp: "0–2°C",  slots: 6,  available: 2, priceDay: 0.0018, lat: -17.4, lng: 32.2 },
  { id: 3, name: "Bindura FreshHub",    district: "Bindura",   capacity: 40000, used: 12000, temp: "4–6°C",  slots: 10, available: 6, priceDay: 0.0015, lat: -17.3, lng: 31.3 },
  { id: 4, name: "Goromonzi Store",     district: "Goromonzi", capacity: 25000, used: 24000, temp: "2–4°C",  slots: 5,  available: 1, priceDay: 0.002, lat: -17.9, lng: 31.3 },
  { id: 5, name: "Harare Central Hub",  district: "Harare",    capacity: 80000, used: 42000, temp: "1–3°C",  slots: 15, available: 7, priceDay: 0.0022, lat: -17.8, lng: 31.0 },
  { id: 6, name: "Bulawayo AgriStore",  district: "Bulawayo",  capacity: 60000, used: 28000, temp: "3–5°C",  slots: 12, available: 5, priceDay: 0.0019, lat: -20.1, lng: 28.6 },
];

export const PRICE_HISTORY = {
  Maize:      [0.38, 0.40, 0.41, 0.43, 0.44, 0.45, 0.44, 0.46],
  Tomatoes:   [0.90, 1.00, 1.10, 1.15, 1.20, 1.18, 1.22, 1.20],
  Milk:       [0.72, 0.74, 0.76, 0.78, 0.80, 0.79, 0.81, 0.80],
  Soya:       [0.52, 0.54, 0.55, 0.57, 0.58, 0.60, 0.61, 0.60],
  Wheat:      [0.48, 0.50, 0.51, 0.53, 0.55, 0.54, 0.56, 0.55],
  Groundnuts: [0.95, 1.00, 1.02, 1.05, 1.08, 1.10, 1.09, 1.10],
};

export const CROPS     = ["Maize","Tomatoes","Milk","Soya","Peppers","Sunflower","Beef","Wheat","Groundnuts","Sweet Potatoes"];
export const DISTRICTS = ["Mazowe","Mutoko","Bindura","Goromonzi","Harare","Bulawayo","Mutare","Gweru","Masvingo"];
export const GRADES    = ["A+","A","B","C"];
export const WEEKS     = ["W1","W2","W3","W4","W5","W6","W7","W8"];

export const CROP_EMOJI = { Maize:"🌽", Tomatoes:"🍅", Milk:"🥛", Soya:"🫘", Peppers:"🫑", Sunflower:"🌻", Beef:"🥩", Wheat:"🌾", Groundnuts:"🥜", "Sweet Potatoes":"🍠" };
