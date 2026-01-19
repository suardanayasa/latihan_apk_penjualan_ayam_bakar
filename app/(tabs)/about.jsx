import AsyncStorage from '@react-native-async-storage/async-storage';
import { Camera } from 'expo-camera';
import * as Location from 'expo-location';
import { Link, useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { Dimensions, Linking, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'; // Dimensions dipindahkan ke sini
import { auth } from '../../config/firebase'; // Sesuaikan path

// --- BARIS INI DIHAPUS: const { width, height } = Dimensions.get('window'); ---

// Custom Alert Modal Component untuk Web (Tidak ada perubahan pada komponen ini)
const CustomAlert = ({ visible, title, message, onClose, onConfirm, showCancel = false }) => {
  if (!visible) return null;

  const alertStyles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    },
    modal: {
      backgroundColor: '#ffffff',
      borderRadius: 12,
      padding: 24,
      minWidth: 320,
      maxWidth: 420,
      margin: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 10,
      borderTop: '4px solid #C41E3A',
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      marginBottom: 12,
      textAlign: 'center',
      color: '#C41E3A',
    },
    message: {
      fontSize: 16,
      marginBottom: 24,
      textAlign: 'center',
      color: '#2C3E50',
      lineHeight: 24,
    },
    buttonContainer: {
      flexDirection: 'row',
      justifyContent: showCancel ? 'space-around' : 'center',
      gap: 12,
    },
    button: {
      backgroundColor: '#C41E3A',
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 8,
      minWidth: 100,
      elevation: 2,
      shadowColor: '#C41E3A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
    },
    cancelButton: {
      backgroundColor: '#ffffff',
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 8,
      minWidth: 100,
      borderWidth: 2,
      borderColor: '#C41E3A',
    },
    buttonText: {
      color: '#ffffff',
      textAlign: 'center',
      fontWeight: '600',
      fontSize: 16,
    },
    cancelButtonText: {
      color: '#C41E3A',
      textAlign: 'center',
      fontWeight: '600',
      fontSize: 16,
    },
  };

  return (
    <View style={alertStyles.overlay}>
      <View style={alertStyles.modal}>
        <Text style={alertStyles.title}>{title}</Text>
        <Text style={alertStyles.message}>{message}</Text>
        <View style={alertStyles.buttonContainer}>
          {showCancel && (
            <TouchableOpacity style={alertStyles.cancelButton} onPress={onClose}>
              <Text style={alertStyles.cancelButtonText}>Batal</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={alertStyles.button} onPress={onConfirm || onClose}>
            <Text style={alertStyles.buttonText}>{showCancel ? 'Ya' : 'OK'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default function About() {
  const [location, setLocation] = useState(null);
  const [cameraPermission, setCameraPermission] = useState(null);
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    message: '',
    callback: null,
    showCancel: false
  });
  const router = useRouter();

  // ----- States Baru untuk Fungsionalitas Langsung -----
  const [isCameraActive, setIsCameraActive] = useState(false); // Mengontrol tampilan kamera
  const [displayedLocation, setDisplayedLocation] = useState(null); // Menampilkan lokasi di UI
  const cameraRef = useRef(null); // Referensi untuk komponen Camera

  useEffect(() => {
    getLocationPermission();
    getCameraPermission();
  }, []);

  const handleAlert = (title, message, callback, showCancel = false) => {
    if (Platform.OS === 'web') {
      setAlertConfig({
        visible: true,
        title,
        message,
        callback,
        showCancel
      });
    } else {
      const Alert = require('react-native').Alert;
      if (showCancel) {
        Alert.alert(title, message, [
          { text: 'Batal', style: 'cancel', onPress: () => { if (callback && !alertConfig.showCancel) callback(); } },
          { text: 'Ya', onPress: callback }
        ]);
      } else {
        Alert.alert(title, message, [{ text: 'OK', onPress: callback }]);
      }
    }
  };

  const closeAlert = () => {
    const callback = alertConfig.callback;
    setAlertConfig({ visible: false, title: '', message: '', callback: null, showCancel: false });
    if (callback) callback();
  };

  const confirmAlert = () => {
    const callback = alertConfig.callback;
    closeAlert();
    if (callback) callback();
  };

  const getLocationPermission = async () => {
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const newLocation = {
                coords: {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude
                }
              };
              setLocation(newLocation);
              setDisplayedLocation(`Lat: ${newLocation.coords.latitude.toFixed(6)}, Lon: ${newLocation.coords.longitude.toFixed(6)}`);
            },
            (error) => {
              console.log('Web geolocation error:', error);
              handleAlert(
                'Izin Lokasi Diperlukan',
                'Mohon izinkan akses lokasi di pengaturan browser Anda dan refresh halaman setelah mengizinkan.'
              );
              setDisplayedLocation('Lokasi Ditolak/Tidak Tersedia di Web.');
            }
          );
        } else {
          handleAlert('Geolocation Tidak Didukung', 'Browser Anda tidak mendukung Geolocation atau terjadi masalah browser.', null, false);
          setDisplayedLocation('Geolocation Tidak Didukung.');
        }
        return;
      }

      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        handleAlert(
          'Izin Lokasi Diperlukan',
          'Aplikasi membutuhkan akses lokasi untuk fitur ini. Mohon izinkan di pengaturan aplikasi Anda. Setelah diizinkan, coba lagi.',
          () => {
            Linking.openSettings();
          },
          false
        );
        setDisplayedLocation('Izin Lokasi Ditolak.');
        return;
      }

      let newLocation = await Location.getCurrentPositionAsync({});
      setLocation(newLocation);
      setDisplayedLocation(`Lat: ${newLocation.coords.latitude.toFixed(6)}, Lon: ${newLocation.coords.longitude.toFixed(6)}`);
    } catch (error) {
      console.log('Error getting location:', error);
      handleAlert('Error Lokasi', 'Gagal mendapatkan lokasi. Pastikan GPS aktif dan coba lagi.');
      setDisplayedLocation('Gagal mendapatkan lokasi.');
    }
  };

  const getCameraPermission = async () => {
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && 'mediaDevices' in navigator) {
          try {
            await navigator.mediaDevices.getUserMedia({ video: true });
            setCameraPermission(true);
          } catch (error) {
            setCameraPermission(false);
            handleAlert(
              'Izin Kamera Diperlukan',
              'Mohon izinkan akses kamera di pengaturan browser Anda dan refresh halaman setelah mengizinkan.'
            );
          }
        } else {
          handleAlert('Kamera Tidak Didukung', 'Browser Anda tidak mendukung akses kamera atau terjadi masalah browser.', null, false);
        }
        return;
      }

      const { status } = await Camera.requestCameraPermissionsAsync();
      setCameraPermission(status === 'granted');
      if (status !== 'granted') {
        handleAlert(
          'Izin Kamera Diperlukan',
          'Aplikasi membutuhkan akses kamera untuk fitur ini. Mohon izinkan di pengaturan aplikasi Anda. Setelah diizinkan, coba lagi.',
          () => {
            Linking.openSettings();
          },
          false
        );
      }
    } catch (error) {
      console.log('Error getting camera permission:', error);
      handleAlert('Error Kamera', 'Gagal mendapatkan izin kamera. Pastikan kamera tidak sedang digunakan aplikasi lain.');
    }
  };

  const showLocation = () => {
    getLocationPermission();
    if (location) { // Jika lokasi sudah terdeteksi sebelumnya
        handleAlert(
            'Lokasi Terdeteksi',
            `Latitude: ${location.coords.latitude.toFixed(6)}\nLongitude: ${location.coords.longitude.toFixed(6)}`
        );
    } else { // Jika belum ada lokasi, tampilkan pesan loading
        handleAlert('Mendapatkan Lokasi...', 'Sedang mencoba mendapatkan lokasi Anda. Mohon tunggu.');
    }
  };

  const showCameraInfo = () => {
    if (cameraPermission === null) { // Jika status izin kamera masih loading
        handleAlert('Meminta Izin Kamera', 'Sedang memuat status izin kamera. Mohon tunggu.');
    } else if (cameraPermission) {
      setIsCameraActive(true); // Aktifkan tampilan kamera jika izin ada
    } else { // Jika izin ditolak
      handleAlert('Kamera Tidak Tersedia', 'Mohon berikan izin kamera. Coba lagi?', getCameraPermission, true);
    }
  };

  const hideCamera = () => {
    setIsCameraActive(false);
  };

  const handleLogout = () => {
    handleAlert(
      'Konfirmasi Logout',
      'Apakah Anda yakin ingin keluar dari akun?',
      performLogout,
      true
    );
  };

  const performLogout = async () => {
    try {
      if (auth && auth.currentUser) {
        await signOut(auth);
        console.log('Firebase logout successful');
      }

      if (Platform.OS !== 'web') {
        await AsyncStorage.multiRemove([
          'userToken', 'userId', 'userEmail', 'userData', 'authToken', 'refreshToken'
        ]);
      } else {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userData');
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
      }

      handleAlert('Logout Berhasil', 'Anda telah keluar dari akun', () => {
        router.replace('/login');
      });

    } catch (error) {
      console.error('Logout error:', error);
      handleAlert('Error', 'Gagal logout. Silakan coba lagi.');
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#ffffff',
    },
    header: {
      backgroundColor: '#C41E3A',
      paddingTop: Platform.OS === 'web' ? 20 : 40,
      paddingBottom: 20,
      paddingHorizontal: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.3)',
    },
    backButtonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '600',
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: '700',
      color: '#ffffff',
      textAlign: 'center',
      marginTop: 16,
      letterSpacing: 0.5,
    },
    content: {
      padding: 20,
      backgroundColor: '#ffffff',
    },
    mainCard: {
      backgroundColor: '#ffffff',
      borderRadius: 16,
      padding: 24,
      marginBottom: 24,
      shadowColor: '#C41E3A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 6,
      borderTop: '4px solid #C41E3A',
    },
    restaurantName: {
      fontSize: 24,
      fontWeight: '700',
      color: '#C41E3A',
      marginBottom: 12,
      textAlign: 'center',
    },
    description: {
      fontSize: 16,
      lineHeight: 26,
      color: '#2C3E50',
      marginBottom: 20,
      textAlign: 'justify',
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: '#C41E3A',
      marginBottom: 12,
      borderBottomWidth: 2,
      borderBottomColor: '#FFE5E5',
      paddingBottom: 4,
    },
    memberItem: {
      fontSize: 16,
      color: '#2C3E50',
      marginBottom: 8,
      paddingLeft: 12,
    },
    infoItem: {
      fontSize: 16,
      color: '#2C3E50',
      marginBottom: 8,
      paddingLeft: 8,
    },
    featuresTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: '#C41E3A',
      marginBottom: 20,
      textAlign: 'center',
    },
    featureButton: {
      backgroundColor: '#ffffff',
      borderWidth: 2,
      borderColor: '#C41E3A',
      borderRadius: 12,
      padding: 18,
      marginBottom: 16,
      alignItems: 'center',
      shadowColor: '#C41E3A',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 4,
    },
    featureButtonActive: {
      backgroundColor: '#C41E3A',
    },
    featureIcon: {
      fontSize: 24,
      marginBottom: 8,
    },
    featureTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: '#C41E3A',
      marginBottom: 4,
    },
    featureTitleActive: {
      color: '#ffffff',
    },
    featureSubtitle: {
      fontSize: 14,
      color: '#666666',
      textAlign: 'center',
    },
    featureSubtitleActive: {
      color: '#FFE5E5',
    },
    logoutButton: {
      backgroundColor: '#8B0000',
      padding: 18,
      borderRadius: 12,
      marginBottom: 24,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      shadowColor: '#8B0000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    },
    logoutIcon: {
      fontSize: 20,
      marginRight: 12,
    },
    logoutText: {
      color: '#ffffff',
      fontSize: 18,
      fontWeight: '700',
    },
    quoteCard: {
      backgroundColor: '#FFE5E5',
      borderRadius: 12,
      padding: 20,
      marginBottom: 24,
      borderLeftWidth: 4,
      borderLeftColor: '#C41E3A',
    },
    quoteText: {
      fontSize: 17,
      fontStyle: 'italic',
      textAlign: 'center',
      color: '#8B0000',
      fontWeight: '500',
    },
    footer: {
      backgroundColor: '#F8F9FA',
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: '#E5E5E5',
    },
    platformInfo: {
      fontSize: 12,
      color: '#666666',
      textAlign: 'center',
      fontWeight: '500',
    },
    // ----- Styles Baru untuk Fungsionalitas Langsung -----
    cameraOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1001,
    },
    cameraPreview: {
        width: Dimensions.get('window').width, // Mengakses Dimensions di dalam StyleSheet.create
        height: Dimensions.get('window').height, // Mengakses Dimensions di dalam StyleSheet.create
    },
    closeCameraButton: {
        position: 'absolute',
        top: 50,
        right: 20,
        backgroundColor: 'rgba(255,0,0,0.7)',
        padding: 10,
        borderRadius: 25,
        zIndex: 1002,
    },
    closeCameraText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    locationDisplayCard: {
        backgroundColor: '#E0F2F7',
        borderRadius: 12,
        padding: 15,
        marginBottom: 24,
        alignItems: 'center',
        borderLeftWidth: 4,
        borderLeftColor: '#007BFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    locationDisplayTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0056B3',
        marginBottom: 8,
    },
    locationDisplayText: {
        fontSize: 16,
        color: '#333333',
        textAlign: 'center',
        marginBottom: 10,
    },
    clearLocationButton: {
        backgroundColor: '#6C757D',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 8,
    },
    clearLocationText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '600',
    },
    // Pesan fallback untuk kamera di web (tetap sama)
    webCameraFallback: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    webCameraFallbackText: {
        color: 'white',
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 20,
    },
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Link href="/" asChild>
          <TouchableOpacity style={styles.backButton}>
            <Text style={styles.backButtonText}>← Kembali</Text>
          </TouchableOpacity>
        </Link>
        <Text style={styles.headerTitle}>About Us</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Main Information Card */}
        <View style={styles.mainCard}>
          <Text style={styles.restaurantName}>
            Warung Ayam Bakar
          </Text>
          <Text style={styles.description}>
            Warung ayam bakar terbaik dengan cita rasa autentik Indonesia.
            Kami menggunakan bumbu tradisional dan teknik pembakaran dengan arang
            berkualitas untuk menghasilkan ayam bakar yang lezat dan berkualitas.
          </Text>

          <Text style={styles.sectionTitle}>
            Tim Pengembang:
          </Text>
          <Text style={styles.memberItem}>• Anggota 1</Text>
          <Text style={styles.memberItem}>• Anggota 2</Text>
          <Text style={styles.memberItem}>• Anggota 3</Text>
          <Text style={[styles.memberItem, { marginBottom: 20 }]}>• Anggota 4</Text>

          <Text style={styles.sectionTitle}>
            Jam Operasional:
          </Text>
          <Text style={styles.infoItem}>Senin - Jumat: 10:00 - 21:00</Text>
          <Text style={[styles.infoItem, { marginBottom: 20 }]}>Sabtu - Minggu: 09:00 - 22:00</Text>

          <Text style={styles.sectionTitle}>
            Kontak:
          </Text>
          <Text style={styles.infoItem}>Telepon: 0812-3456-7890</Text>
          <Text style={styles.infoItem}>Email: info@warungayambakar.com</Text>
        </View>

        {/* Sensor Features */}
        <Text style={styles.featuresTitle}>
          Fitur Aplikasi
        </Text>

        <TouchableOpacity
          style={styles.featureButton}
          onPress={showLocation}
        >
          <Text style={styles.featureIcon}>📍</Text>
          <Text style={styles.featureTitle}>Lokasi GPS</Text>
          <Text style={styles.featureSubtitle}>
            Untuk layanan delivery dan navigasi
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.featureButton}
          onPress={showCameraInfo}
        >
          <Text style={styles.featureIcon}>📷</Text>
          <Text style={styles.featureTitle}>Kamera</Text>
          <Text style={styles.featureSubtitle}>
            Untuk foto review dan dokumentasi produk
          </Text>
        </TouchableOpacity>

        {/* ----- Tampilan Lokasi (Baru) ----- */}
        {displayedLocation && (
            <View style={styles.locationDisplayCard}>
                <Text style={styles.locationDisplayTitle}>Lokasi Terdeteksi:</Text>
                <Text style={styles.locationDisplayText}>{displayedLocation}</Text>
                <TouchableOpacity style={styles.clearLocationButton} onPress={() => setDisplayedLocation(null)}>
                    <Text style={styles.clearLocationText}>Bersihkan</Text>
                </TouchableOpacity>
            </View>
        )}

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Keluar Akun</Text>
        </TouchableOpacity>

        {/* Quote */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteText}>
            "Ayam bakar terenak di kota dengan harga terjangkau dan pelayanan terbaik!"
          </Text>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.platformInfo}>
          Running on: {Platform.OS} | Warung Ayam Bakar App v1.0
        </Text>
      </View>

      {/* Custom Alert Modal untuk Web */}
      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={closeAlert}
        onConfirm={confirmAlert}
        showCancel={alertConfig.showCancel}
      />

      {/* ----- Tampilan Kamera (Baru) ----- */}
      {isCameraActive && cameraPermission && (
          <View style={styles.cameraOverlay}>
              {/* Pesan Fallback untuk Web (Expo Go tidak menampilkan pratinjau kamera langsung di web) */}
              {Platform.OS === 'web' ? (
                  <View style={styles.cameraPreview}> {/* Menggunakan cameraPreview sebagai container fallback */}
                      <View style={styles.webCameraFallback}>
                          <Text style={styles.webCameraFallbackText}>
                              Pratinjau Kamera langsung tidak didukung penuh di web Expo Go. {'\n'}
                              Harap gunakan perangkat mobile (Android/iOS) untuk pengalaman kamera lengkap.
                          </Text>
                      </View>
                      {/* Tombol Tutup untuk fallback */}
                      <TouchableOpacity style={styles.closeCameraButton} onPress={hideCamera}>
                          <Text style={styles.closeCameraText}>Tutup Kamera</Text>
                      </TouchableOpacity>
                  </View>
              ) : (
                  // Tampilan Kamera untuk Native (Android/iOS)
                  <Camera style={styles.cameraPreview} type={Camera.Constants.Type.back} ref={cameraRef}>
                      {/* Overlay untuk tombol kontrol */}
                      <TouchableOpacity style={styles.closeCameraButton} onPress={hideCamera}>
                          <Text style={styles.closeCameraText}>X Tutup Kamera</Text>
                      </TouchableOpacity>
                  </Camera>
              )}
          </View>
      )}

    </View>
  );
}