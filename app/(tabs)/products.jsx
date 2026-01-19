import { Link, useRouter } from 'expo-router';
import { Dimensions, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

// --- Mendefinisikan skala responsif ---
const BASE_WIDTH = 375; // Lebar layar dasar (misal iPhone 8) yang Anda gunakan saat mendesain
const scale = width / BASE_WIDTH; // Faktor skala berdasarkan lebar layar saat ini

// Fungsi pembantu untuk menskalakan ukuran font
const normalize = (size) => Math.round(size * scale);
// Fungsi pembantu untuk menskalakan ukuran dimensi (height/width/padding/margin)
const normalizeSize = (size) => Math.round(size * scale);


// Define consistent colors with red theme
const Colors = {
  primary: '#C41E3A', // Rich red
  primaryDark: '#A01729', // Darker red for shadows
  secondary: '#FFFFFF', // White
  accent: '#FF4757', // Bright red accent
  background: '#F8F9FA', // Light gray background
  cardBackground: '#FFFFFF', // White for cards
  textDark: '#2C3E50', // Dark blue-gray
  textLight: '#FFFFFF', // White text
  textMuted: '#6C757D', // Gray text
  border: '#E9ECEF', // Light gray border
  success: '#28A745', // Green for success
  shadow: 'rgba(196, 30, 58, 0.15)', // Red shadow
  orange: '#FF8C00', // Orange for price highlight
};

const products = [
  {
    id: 1,
    name: 'Ayam Bakar Paha Bawah',
    price: 15000,
    originalPrice: 17000,
    description: 'Ayam bakar paha bawah dengan bumbu khas',
    details: 'Dibakar dengan arang berkualitas, bumbu meresap sempurna',
    image: require('../../assets/images/ayamsamball.png'),
    rating: 4.8,
    isPopular: true
  },
  {
    id: 2,
    name: 'Ayam Bakar Paha Atas',
    price: 18000,
    originalPrice: 20000,
    description: 'Ayam bakar paha atas yang empuk dan lezat',
    details: 'Daging paha atas yang empuk dengan bumbu tradisional',
    image: require('../../assets/images/ayamsamball.png'),
    rating: 4.9,
    isPopular: false
  },
  {
    id: 3,
    name: 'Ayam Bakar Dada',
    price: 20000,
    originalPrice: 23000,
    description: 'Ayam bakar dada dengan daging tebal',
    details: 'Daging dada ayam tebal, protein tinggi, rendah lemak',
    image: require('../../assets/images/ayamsamball.png'),
    rating: 4.7,
    isPopular: true
  },
  {
    id: 4,
    name: 'Ayam Bakar Sayap',
    price: 12000,
    originalPrice: 14000,
    description: 'Ayam bakar sayap renyah dan gurih',
    details: 'Sayap ayam renyah di luar, juicy di dalam',
    image: require('../../assets/images/ayamsamball.png'),
    rating: 4.6,
    isPopular: false
  }
];

export default function Products() {
  const router = useRouter();

  const handleOrder = (productId) => {
    console.log(`Viewing product detail ${productId}`);
    router.push(`/product-detail/${productId}`);
  };

  // Calculate card width for 2 columns, adjusting automatically based on screen size
  const cardWidth = (width - normalizeSize(60)) / 2; // Menskalakan margin horizontal

  return (
    <SafeAreaView style={styles.container}>
      {/* Enhanced Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Link href="/" asChild>
            <TouchableOpacity style={styles.backButton}>
              <Text style={styles.backButtonText}>← Kembali</Text>
            </TouchableOpacity>
          </Link>
          <Text style={styles.headerTitle}>Daftar Produk</Text>
          <View style={styles.headerSubtitle}>
            <Text style={styles.headerSubtitleText}>Menu Spesial Kami</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Products Grid - 2 Columns */}
        <View style={styles.productsContainer}>
          {products.map((product, index) => (
            <TouchableOpacity
              key={product.id}
              style={[styles.productCard, { width: cardWidth }]}
              onPress={() => router.push(`/product-detail?id=${product.id}`)}
              activeOpacity={0.9}
            >
              {/* Popular Badge */}
              {product.isPopular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularBadgeText}>POPULER</Text>
                </View>
              )}

              {/* Product Image Container */}
              <View style={styles.imageContainer}>
                <Image source={product.image} style={styles.productImage} />

                {/* Rating Badge */}
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingText}>⭐ {product.rating}</Text>
                </View>
              </View>

              {/* Product Info */}
              <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={2}>
                  {product.name}
                </Text>
                <Text style={styles.productDescription} numberOfLines={2}>
                  {product.description}
                </Text>

                {/* Enhanced Price Section */}
                <View style={styles.priceSection}>
                  <View style={styles.priceContainer}>
                    <Text style={styles.currentPrice}>
                      Rp {product.price.toLocaleString('id-ID')}
                    </Text>
                    {product.originalPrice && (
                      <Text style={styles.originalPrice}>
                        Rp {product.originalPrice.toLocaleString('id-ID')}
                      </Text>
                    )}
                  </View>

                  {/* Discount Badge */}
                  {product.originalPrice && (
                    <View style={styles.discountBadge}>
                      <Text style={styles.discountText}>
                        -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                      </Text>
                    </View>
                  )}
                </View>

                {/* Order Button */}
                <TouchableOpacity
                  style={styles.orderButton}
                  onPress={() => router.push(`/product-detail?id=${product.id}`)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.orderButtonText}>🛒 Pesan</Text>
                </TouchableOpacity>
              </View>

              {/* Decorative gradient overlay */}
              <View style={styles.decorativeGradient} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Bottom spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: normalizeSize(10),
    paddingBottom: normalizeSize(30),
    borderBottomLeftRadius: normalizeSize(30),
    borderBottomRightRadius: normalizeSize(30),
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: normalizeSize(6) },
    shadowOpacity: 0.4,
    shadowRadius: normalizeSize(12),
    elevation: normalizeSize(10),
  },
  headerContent: {
    paddingHorizontal: normalizeSize(20),
    alignItems: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingVertical: normalizeSize(10),
    paddingHorizontal: normalizeSize(18),
    borderRadius: normalizeSize(25),
    marginBottom: normalizeSize(15),
    borderWidth: normalizeSize(1),
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  backButtonText: {
    color: Colors.textLight,
    fontSize: normalize(14),
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: normalize(32),
    fontWeight: '900',
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: normalizeSize(8),
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: normalizeSize(2) },
    textShadowRadius: normalizeSize(4),
  },
  headerSubtitle: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: normalizeSize(20),
    paddingVertical: normalizeSize(8),
    borderRadius: normalizeSize(20),
  },
  headerSubtitleText: {
    color: Colors.textLight,
    fontSize: normalize(14),
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: normalizeSize(20),
  },
  productsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: normalizeSize(20), // Menggunakan gap untuk jarak antar kartu
  },
  productCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: normalizeSize(20),
    overflow: 'hidden',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: normalizeSize(4) },
    shadowOpacity: 0.25,
    shadowRadius: normalizeSize(12),
    elevation: normalizeSize(8),
    borderWidth: normalizeSize(1),
    borderColor: Colors.border,
    position: 'relative',
    marginBottom: normalizeSize(10), // Tambahkan sedikit margin-bottom untuk jarak antar baris jika gap tidak cukup
  },
  popularBadge: {
    position: 'absolute',
    top: normalizeSize(12),
    left: normalizeSize(12),
    backgroundColor: Colors.orange,
    paddingHorizontal: normalizeSize(8),
    paddingVertical: normalizeSize(4),
    borderRadius: normalizeSize(12),
    zIndex: 10,
  },
  popularBadgeText: {
    color: Colors.textLight,
    fontSize: normalize(10),
    fontWeight: '800',
  },
  imageContainer: {
    position: 'relative',
    height: normalizeSize(140), // Tinggi gambar akan ikut berskala
    width: '100%',
  },
  productImage: {
    width: '100%', // Gambar akan mengisi lebar container productCard yang responsif
    height: '100%',
    resizeMode: 'cover', // Penting agar gambar tidak terdistorsi dan mengisi area
  },
  ratingBadge: {
    position: 'absolute',
    top: normalizeSize(12),
    right: normalizeSize(12),
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: normalizeSize(8),
    paddingVertical: normalizeSize(4),
    borderRadius: normalizeSize(12),
  },
  ratingText: {
    color: Colors.textLight,
    fontSize: normalize(12),
    fontWeight: '600',
  },
  productInfo: {
    padding: normalizeSize(16),
    flex: 1, // Memungkinkan info produk menggunakan ruang yang tersedia
  },
  productName: {
    fontSize: normalize(16),
    fontWeight: '800',
    color: Colors.textDark,
    marginBottom: normalizeSize(6),
    lineHeight: normalizeSize(22),
  },
  productDescription: {
    fontSize: normalize(13),
    color: Colors.textMuted,
    marginBottom: normalizeSize(12),
    lineHeight: normalizeSize(18),
  },
  priceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: normalizeSize(12),
  },
  priceContainer: {
    flex: 1, // Memungkinkan harga mengambil ruang sebanyak mungkin
  },
  currentPrice: {
    fontSize: normalize(16),
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: normalizeSize(2),
  },
  originalPrice: {
    fontSize: normalize(12),
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: Colors.success,
    paddingHorizontal: normalizeSize(6),
    paddingVertical: normalizeSize(2),
    borderRadius: normalizeSize(8),
  },
  discountText: {
    color: Colors.textLight,
    fontSize: normalize(10),
    fontWeight: '700',
  },
  orderButton: {
    backgroundColor: Colors.primary,
    paddingVertical: normalizeSize(12),
    paddingHorizontal: normalizeSize(16),
    borderRadius: normalizeSize(15),
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: normalizeSize(3) },
    shadowOpacity: 0.3,
    shadowRadius: normalizeSize(6),
    elevation: normalizeSize(5),
  },
  orderButtonText: {
    color: Colors.textLight,
    fontSize: normalize(14),
    fontWeight: '700',
  },
  decorativeGradient: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: normalizeSize(50),
    height: normalizeSize(50),
    backgroundColor: `${Colors.accent}08`, // Sedikit transparan
    borderBottomLeftRadius: normalizeSize(25),
  },
  bottomSpacing: {
    height: normalizeSize(30), // Spasi di bagian bawah ScrollView
  },
});