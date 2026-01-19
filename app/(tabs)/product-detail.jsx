import * as Notifications from 'expo-notifications';
import { Link, useLocalSearchParams } from 'expo-router';
import { addDoc, collection } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { db } from '../../config/firebase';

// Enhanced color palette matching the main page
const Colors = {
  primary: '#DC2626',
  primaryDark: '#B91C1C',
  primaryLight: '#EF4444',
  secondary: '#FFFFFF',
  accent: '#F97316',
  background: '#FEF2F2',
  cardBackground: '#FFFFFF',
  textDark: '#1F2937',
  textLight: '#FFFFFF',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  shadow: '#000000',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
};

// Custom Alert Modal Component untuk Web
const CustomAlert = ({ visible, title, message, onClose, onConfirm }) => {
  if (!visible) return null;

  return (
    <View style={styles.alertOverlay}>
      <View style={styles.alertModal}>
        <View style={styles.alertHeader}>
          <Text style={styles.alertTitle}>{title}</Text>
        </View>
        <Text style={styles.alertMessage}>{message}</Text>
        <View style={styles.alertButtonContainer}>
          <TouchableOpacity style={styles.alertButton} onPress={onClose}>
            <Text style={styles.alertButtonText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const products = [
  {
    id: 1,
    name: 'Ayam Bakar Paha Bawah',
    price: 15000,
    description: 'Ayam bakar paha bawah dengan bumbu khas',
    details: 'Dibakar dengan arang berkualitas, bumbu meresap sempurna. Cocok untuk yang suka daging empuk dan juicy.',
    ingredients: 'Ayam segar, bumbu tradisional, kecap manis, cabai',
    category: 'Paha',
    cookingTime: '25 menit',
    spiceLevel: 'Sedang'
  },
  {
    id: 2,
    name: 'Ayam Bakar Paha Atas',
    price: 18000,
    description: 'Ayam bakar paha atas yang empuk dan lezat',
    details: 'Daging paha atas yang empuk dengan bumbu tradisional. Porsi lebih besar dari paha bawah.',
    ingredients: 'Ayam segar, bumbu rempah, bawang merah, jahe',
    category: 'Paha',
    cookingTime: '30 menit',
    spiceLevel: 'Sedang'
  },
  {
    id: 3,
    name: 'Ayam Bakar Dada',
    price: 20000,
    description: 'Ayam bakar dada dengan daging tebal',
    details: 'Daging dada ayam tebal, protein tinggi, rendah lemak. Cocok untuk diet sehat.',
    ingredients: 'Dada ayam pilihan, bumbu bakar, kunyit, lengkuas',
    category: 'Dada',
    cookingTime: '35 menit',
    spiceLevel: 'Ringan'
  },
  {
    id: 4,
    name: 'Ayam Bakar Sayap',
    price: 12000,
    description: 'Ayam bakar sayap renyah dan gurih',
    details: 'Sayap ayam renyah di luar, juicy di dalam. Ukuran pas untuk camilan.',
    ingredients: 'Sayap ayam, bumbu marinasi, garam, merica',
    category: 'Sayap',
    cookingTime: '20 menit',
    spiceLevel: 'Sedang'
  }
];

const sambelOptions = [
  { id: 1, name: 'Sambel Ijo', price: 2000, description: 'Sambel hijau pedas segar', spiceLevel: 'Pedas', icon: '🌶️' },
  { id: 2, name: 'Sambel Merah', price: 2000, description: 'Sambel merah klasik', spiceLevel: 'Sedang', icon: '🌶️' },
  { id: 3, name: 'Sambel Kecap', price: 3000, description: 'Sambel kecap manis pedas', spiceLevel: 'Ringan', icon: '🍯' }
];

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState(null);
  const [selectedSambel, setSelectedSambel] = useState(null);
  const [alertConfig, setAlertConfig] = useState({ visible: false, title: '', message: '', callback: null });

  useEffect(() => {
    const foundProduct = products.find(p => p.id === parseInt(id));
    setProduct(foundProduct);
  }, [id]);

  const handleAlert = (title, message, callback) => {
    if (Platform.OS === 'web') {
      setAlertConfig({
        visible: true,
        title,
        message,
        callback
      });
    } else {
      const Alert = require('react-native').Alert;
      Alert.alert(title, message, [{ text: 'OK', onPress: callback }]);
    }
  };

  const closeAlert = () => {
    const callback = alertConfig.callback;
    setAlertConfig({ visible: false, title: '', message: '', callback: null });
    if (callback) callback();
  };

  const handleNotification = async (orderData) => {
    try {
      if (Platform.OS === 'web') {
        if ('Notification' in window) {
          const permission = await Notification.requestPermission();
          if (permission === 'granted') {
            new Notification('Pesanan Berhasil!', {
              body: `${orderData.menuItem.name} telah dipesan`,
              icon: '/favicon.ico'
            });
          }
        }
        console.log('Order notification:', orderData);
      } else {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Pesanan Berhasil!',
            body: `${orderData.menuItem.name} telah dipesan`,
            data: { orderData },
          },
          trigger: null,
        });
      }
    } catch (error) {
      console.log('Notification error:', error);
    }
  };

  const handleOrder = async () => {
    if (!product) return;

    try {
      const orderData = {
        menuItem: product,
        sambel: selectedSambel,
        totalPrice: product.price + (selectedSambel ? selectedSambel.price : 0),
        orderTime: new Date().toISOString(),
        status: 'ordered',
        platform: Platform.OS
      };

      await addDoc(collection(db, 'orders'), orderData);
      await handleNotification(orderData);

      handleAlert('🎉 Pesanan Berhasil!', 'Pesanan Anda telah diterima dan akan segera diproses.', () => {
        console.log('Order completed successfully');
      });
    } catch (error) {
      console.error('Error creating order:', error);
      handleAlert('❌ Terjadi Kesalahan', 'Gagal membuat pesanan. Silakan coba lagi.');
    }
  };

  const getSpiceLevelColor = (level) => {
    switch (level) {
      case 'Pedas': return Colors.error;
      case 'Sedang': return Colors.warning;
      case 'Ringan': return Colors.success;
      default: return Colors.textMuted;
    }
  };

  if (!product) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>🔍 Produk tidak ditemukan</Text>
        <Link href="/products" asChild>
          <TouchableOpacity style={styles.backButton}>
            <Text style={styles.backButtonText}>← Kembali ke Produk</Text>
          </TouchableOpacity>
        </Link>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Link href="/products" asChild>
            <TouchableOpacity style={styles.headerBackButton} activeOpacity={0.8}>
              <Text style={styles.headerBackIcon}>←</Text>
              <Text style={styles.headerBackText}>Kembali</Text>
            </TouchableOpacity>
          </Link>
          <Text style={styles.headerTitle}>Detail Produk</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Product Info Card */}
          <View style={styles.productCard}>
            <View style={styles.productHeader}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{product.category}</Text>
              </View>
              <View style={styles.priceBadge}>
                <Text style={styles.priceText}>Rp {product.price.toLocaleString('id-ID')}</Text>
              </View>
            </View>
            
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productDescription}>{product.description}</Text>
            
            {/* Product Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>⏱️</Text>
                <Text style={styles.statLabel}>Waktu Masak</Text>
                <Text style={styles.statValue}>{product.cookingTime}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>🌶️</Text>
                <Text style={styles.statLabel}>Level Pedas</Text>
                <Text style={[styles.statValue, { color: getSpiceLevelColor(product.spiceLevel) }]}>
                  {product.spiceLevel}
                </Text>
              </View>
            </View>
          </View>

          {/* Details Section */}
          <View style={styles.detailCard}>
            <Text style={styles.sectionTitle}>📋 Detail Produk</Text>
            <Text style={styles.detailText}>{product.details}</Text>
          </View>

          {/* Ingredients Section */}
          <View style={styles.detailCard}>
            <Text style={styles.sectionTitle}>🥘 Bahan-bahan</Text>
            <Text style={styles.detailText}>{product.ingredients}</Text>
          </View>

          {/* Sambel Selection */}
          <View style={styles.sambelCard}>
            <Text style={styles.sectionTitle}>🌶️ Pilih Sambel Tambahan</Text>
            <Text style={styles.sectionSubtitle}>Pilih sambel untuk menambah cita rasa (opsional)</Text>
            
            {/* No Sambel Option */}
            <TouchableOpacity
              style={[
                styles.sambelOption,
                selectedSambel === null && styles.sambelOptionSelected
              ]}
              onPress={() => setSelectedSambel(null)}
              activeOpacity={0.8}
            >
              <View style={styles.sambelOptionContent}>
                <Text style={styles.sambelIcon}>🚫</Text>
                <View style={styles.sambelInfo}>
                  <Text style={[
                    styles.sambelName,
                    selectedSambel === null && styles.sambelNameSelected
                  ]}>
                    Tanpa Sambel
                  </Text>
                  <Text style={[
                    styles.sambelDescription,
                    selectedSambel === null && styles.sambelDescriptionSelected
                  ]}>
                    Nikmati rasa original ayam bakar
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Sambel Options */}
            {sambelOptions.map(sambel => (
              <TouchableOpacity
                key={sambel.id}
                style={[
                  styles.sambelOption,
                  selectedSambel?.id === sambel.id && styles.sambelOptionSelected
                ]}
                onPress={() => setSelectedSambel(sambel)}
                activeOpacity={0.8}
              >
                <View style={styles.sambelOptionContent}>
                  <Text style={styles.sambelIcon}>{sambel.icon}</Text>
                  <View style={styles.sambelInfo}>
                    <View style={styles.sambelHeader}>
                      <Text style={[
                        styles.sambelName,
                        selectedSambel?.id === sambel.id && styles.sambelNameSelected
                      ]}>
                        {sambel.name}
                      </Text>
                      <Text style={styles.sambelPrice}>
                        +Rp {sambel.price.toLocaleString('id-ID')}
                      </Text>
                    </View>
                    <Text style={[
                      styles.sambelDescription,
                      selectedSambel?.id === sambel.id && styles.sambelDescriptionSelected
                    ]}>
                      {sambel.description}
                    </Text>
                    <View style={styles.spiceLevelBadge}>
                      <Text style={[styles.spiceLevelText, { color: getSpiceLevelColor(sambel.spiceLevel) }]}>
                        {sambel.spiceLevel}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Order Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>💰 Ringkasan Pesanan</Text>
            
            <View style={styles.summaryItem}>
              <Text style={styles.summaryItemName}>{product.name}</Text>
              <Text style={styles.summaryItemPrice}>Rp {product.price.toLocaleString('id-ID')}</Text>
            </View>
            
            {selectedSambel && (
              <View style={styles.summaryItem}>
                <Text style={styles.summaryItemName}>{selectedSambel.name}</Text>
                <Text style={styles.summaryItemPrice}>Rp {selectedSambel.price.toLocaleString('id-ID')}</Text>
              </View>
            )}
            
            <View style={styles.summaryDivider} />
            
            <View style={styles.summaryTotal}>
              <Text style={styles.summaryTotalLabel}>Total Pembayaran</Text>
              <Text style={styles.summaryTotalPrice}>
                Rp {(product.price + (selectedSambel ? selectedSambel.price : 0)).toLocaleString('id-ID')}
              </Text>
            </View>
          </View>

          {/* Order Button */}
          <TouchableOpacity
            style={styles.orderButton}
            onPress={handleOrder}
            activeOpacity={0.8}
          >
            <Text style={styles.orderButtonIcon}>🛒</Text>
            <Text style={styles.orderButtonText}>Pesan Sekarang</Text>
          </TouchableOpacity>

          {/* Platform Info */}
          <Text style={styles.platformInfo}>
            Platform: {Platform.OS.toUpperCase()}
          </Text>
        </ScrollView>

        {/* Custom Alert Modal */}
        <CustomAlert
          visible={alertConfig.visible}
          title={alertConfig.title}
          message={alertConfig.message}
          onClose={closeAlert}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 20,
  },
  loadingText: {
    fontSize: 18,
    color: Colors.textDark,
    marginBottom: 20,
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 12,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  headerBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
  },
  headerBackIcon: {
    color: Colors.textLight,
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerBackText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 4,
  },
  headerTitle: {
    color: Colors.textLight,
    fontSize: 18,
    fontWeight: '700',
  },
  headerSpacer: {
    width: 80,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 40,
  },
  productCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  categoryText: {
    color: Colors.textLight,
    fontSize: 12,
    fontWeight: '600',
  },
  priceBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  priceText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: '700',
  },
  productName: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textDark,
    marginBottom: 8,
  },
  productDescription: {
    fontSize: 16,
    color: Colors.textMuted,
    lineHeight: 22,
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  statItem: {
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    color: Colors.textDark,
    fontWeight: '700',
  },
  detailCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  detailText: {
    fontSize: 16,
    color: Colors.textDark,
    lineHeight: 24,
  },
  sambelCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  sambelOption: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    backgroundColor: Colors.cardBackground,
  },
  sambelOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  sambelOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sambelIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  sambelInfo: {
    flex: 1,
  },
  sambelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sambelName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
  },
  sambelNameSelected: {
    color: Colors.textLight,
  },
  sambelPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  sambelDescription: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 8,
  },
  sambelDescriptionSelected: {
    color: 'rgba(255,255,255,0.9)',
  },
  spiceLevelBadge: {
    alignSelf: 'flex-start',
  },
  spiceLevelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 16,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryItemName: {
    fontSize: 16,
    color: Colors.textDark,
    flex: 1,
  },
  summaryItemPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textDark,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },
  summaryTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTotalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textDark,
  },
  summaryTotalPrice: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.primary,
  },
  orderButton: {
    backgroundColor: Colors.success,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  orderButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  orderButtonText: {
    color: Colors.textLight,
    fontSize: 18,
    fontWeight: '700',
  },
  platformInfo: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  // Alert Modal Styles
  alertOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  alertModal: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    padding: 24,
    minWidth: 300,
    maxWidth: 400,
    margin: 20,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  alertHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  alertTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textDark,
  },
  alertMessage: {
    fontSize: 16,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  alertButtonContainer: {
    alignItems: 'center',
  },
  alertButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 100,
  },
  alertButtonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});