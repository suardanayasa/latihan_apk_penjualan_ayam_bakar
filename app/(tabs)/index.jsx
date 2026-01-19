import * as Notifications from 'expo-notifications';
import { Link } from 'expo-router';
import { addDoc, collection, getDocs } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../../config/firebase';

// Setup notifikasi
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const { width } = Dimensions.get('window');

// Enhanced color palette with gradients and shadows
const Colors = {
  primary: '#DC2626', // Modern red
  primaryDark: '#B91C1C', // Darker red
  primaryLight: '#EF4444', // Lighter red
  secondary: '#FFFFFF',
  accent: '#F97316', // Orange accent
  background: '#FEF2F2', // Very light red background
  cardBackground: '#FFFFFF',
  textDark: '#1F2937',
  textLight: '#FFFFFF',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  shadow: '#000000',
  success: '#10B981',
  warning: '#F59E0B',
};

const menuItems = [
  { id: 1, name: 'Ayam Bakar Paha Bawah', price: 15000, description: 'Ayam bakar paha bawah dengan bumbu khas', image: require('../../assets/images/ayamsamball.png') },
  { id: 2, name: 'Ayam Bakar Paha Atas', price: 18000, description: 'Ayam bakar paha atas yang empuk dan lezat', image: require('../../assets/images/ayamsamball.png') },
  { id: 3, name: 'Ayam Bakar Dada', price: 20000, description: 'Ayam bakar dada dengan daging tebal', image: require('../../assets/images/ayamsamball.png') },
  { id: 4, name: 'Ayam Bakar Sayap', price: 12000, description: 'Ayam bakar sayap renyah dan gurih', image: require('../../assets/images/ayamsamball.png') }
];

const sambelOptions = [
  { id: 1, name: 'Sambel Ijo', price: 2000 },
  { id: 2, name: 'Sambel Merah', price: 2000 },
  { id: 3, name: 'Sambel Kecap', price: 3000 }
];

export default function Home() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    requestNotificationPermission();
    loadOrders();
  }, []);

  const requestNotificationPermission = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Notifikasi Diperlukan', 'Izinkan notifikasi agar Anda mendapatkan pemberitahuan pesanan.');
    }
  };

  const loadOrders = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'orders'));
      const ordersList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(ordersList);
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const handleOrder = async (menuItem, sambel = null) => {
    try {
      const orderData = {
        menuItem: menuItem,
        sambel: sambel,
        totalPrice: menuItem.price + (sambel ? sambel.price : 0),
        orderTime: new Date().toISOString(),
        status: 'ordered'
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Pesanan Berhasil!',
          body: `${menuItem.name} telah berhasil dipesan.`,
          data: { orderData },
        },
        trigger: null,
      });

      Alert.alert('Berhasil', 'Pesanan Anda telah dibuat!');
      loadOrders();
    } catch (error) {
      console.error('Error creating order:', error);
      Alert.alert('Error', 'Gagal membuat pesanan. Silakan coba lagi.');
    }
  };

  const showOrderOptions = (menuItem) => {
    Alert.alert(
      'Pilih Sambal Tambahan',
      'Apakah Anda ingin menambahkan sambal?',
      [
        { text: 'Tidak, Terima Kasih', onPress: () => handleOrder(menuItem), style: 'cancel' },
        ...sambelOptions.map(sambel => ({
          text: `${sambel.name} (+Rp${sambel.price.toLocaleString('id-ID')})`,
          onPress: () => handleOrder(menuItem, sambel)
        }))
      ]
    );
  };

  const renderMenuItem = ({ item }) => (
    <TouchableOpacity
      key={item.id}
      style={styles.menuItemCard}
      onPress={() => showOrderOptions(item)}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        <Image source={item.image} style={styles.menuItemImage} />
        <View style={styles.priceTag}>
          <Text style={styles.priceTagText}>
            Rp {item.price.toLocaleString('id-ID')}
          </Text>
        </View>
      </View>
      
      <View style={styles.menuItemDetails}>
        <Text style={styles.menuItemName} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.menuItemDescription} numberOfLines={2}>
          {item.description}
        </Text>
        
        <TouchableOpacity style={styles.orderButton} activeOpacity={0.8}>
          <Text style={styles.orderButtonText}>Pesan Sekarang</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <SafeAreaView style={styles.container}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header with gradient effect */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>🔥 Warung Ayam Bakar</Text>
            <Text style={styles.headerSubtitle}>Cita Rasa Autentik Indonesia</Text>
          </View>

          {/* Navigation with enhanced styling */}
          <View style={styles.navigationContainer}>
            <Link href="/products" asChild>
              <TouchableOpacity style={styles.navButton} activeOpacity={0.8}>
                <Text style={styles.navIcon}>🍗</Text>
                <Text style={styles.navButtonText}>Produk</Text>
              </TouchableOpacity>
            </Link>
            <Link href="/about" asChild>
              <TouchableOpacity style={styles.navButton} activeOpacity={0.8}>
                <Text style={styles.navIcon}>ℹ️</Text>
                <Text style={styles.navButtonText}>Tentang Kami</Text>
              </TouchableOpacity>
            </Link>
          </View>

          {/* Menu Items Section with enhanced design */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>✨ Menu Spesial Kami</Text>
            <Text style={styles.sectionSubtitle}>Dipanggang dengan bumbu rahasia turun temurun</Text>
            
            <FlatList
              data={menuItems}
              renderItem={renderMenuItem}
              keyExtractor={(item) => item.id.toString()}
              numColumns={2}
              columnWrapperStyle={styles.row}
              contentContainerStyle={styles.menuListContainer}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
            />
          </View>

          {/* Recent Orders Section with enhanced styling */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>📋 Pesanan Terakhir</Text>
            {orders.length > 0 ? (
              <View style={styles.ordersContainer}>
                {orders.slice(-3).map((order, index) => (
                  <View key={order.id} style={[styles.orderItem, { 
                    transform: [{ scale: 1 - (index * 0.02) }] 
                  }]}>
                    <View style={styles.orderHeader}>
                      <View style={styles.orderStatus}>
                        <Text style={styles.orderStatusText}>✅ Berhasil</Text>
                      </View>
                      <Text style={styles.orderTime}>
                        {new Date(order.orderTime).toLocaleTimeString('id-ID', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </Text>
                    </View>
                    
                    <Text style={styles.orderText}>
                      <Text style={styles.orderItemName}>{order.menuItem.name}</Text>
                      {order.sambel && (
                        <Text style={styles.orderSambel}> + {order.sambel.name}</Text>
                      )}
                    </Text>
                    
                    <View style={styles.orderFooter}>
                      <Text style={styles.orderTotalPrice}>
                        Total: Rp {order.totalPrice.toLocaleString('id-ID')}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyOrdersContainer}>
                <Text style={styles.emptyOrdersIcon}>🍽️</Text>
                <Text style={styles.noOrdersText}>Belum ada pesanan</Text>
                <Text style={styles.noOrdersSubtext}>Yuk, pesan menu favorit Anda!</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: Colors.textLight,
    opacity: 0.9,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 32,
    gap: 12,
  },
  navButton: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  navIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  navButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  sectionContainer: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 4,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  menuListContainer: {
    paddingHorizontal: 20,
  },
  row: {
    justifyContent: 'space-between',
  },
  menuItemCard: {
    width: '48%',
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  imageContainer: {
    position: 'relative',
    height: 140,
  },
  menuItemImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  priceTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  priceTagText: {
    color: Colors.textLight,
    fontSize: 12,
    fontWeight: '700',
  },
  menuItemDetails: {
    padding: 16,
  },
  menuItemName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 6,
    lineHeight: 20,
  },
  menuItemDescription: {
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 12,
    lineHeight: 16,
  },
  orderButton: {
    backgroundColor: Colors.accent,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  orderButtonText: {
    color: Colors.textLight,
    fontSize: 14,
    fontWeight: '600',
  },
  ordersContainer: {
    paddingHorizontal: 20,
  },
  orderItem: {
    backgroundColor: Colors.cardBackground,
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderStatus: {
    backgroundColor: Colors.success,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  orderStatusText: {
    color: Colors.textLight,
    fontSize: 10,
    fontWeight: '600',
  },
  orderTime: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  orderText: {
    fontSize: 15,
    marginBottom: 8,
  },
  orderItemName: {
    fontWeight: '700',
    color: Colors.textDark,
  },
  orderSambel: {
    color: Colors.textMuted,
    fontStyle: 'italic',
  },
  orderFooter: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 8,
  },
  orderTotalPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
  emptyOrdersContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyOrdersIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  noOrdersText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textDark,
    marginBottom: 4,
  },
  noOrdersSubtext: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});