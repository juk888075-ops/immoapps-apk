import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router'; // Ajout de useLocalSearchParams
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// 1. Traductions
const translations = {
  FR: {
    loading: "Vérification de sécurité...",
    title: "Espace Expert",
    subtitle: "Votre appareil est votre clé d'accès",
    loginBtn: " Accéder au marché ",
    createBtn: "Créer mon Bureau Expert",
    back: "Retour au menu"
  },
  EN: {
    loading: "Security check...",
    title: "Expert Space",
    subtitle: "Your device is your access key",
    loginBtn: "Access my Office",
    createBtn: "Create my Expert Office",
    back: "Back to menu"
  }
};

export default function ChoixExpertMode() {
  const router = useRouter();
  const params = useLocalSearchParams(); // Récupère la langue
  const [chargement, setChargement] = useState(true);
  const [aDejaUnCompte, setADejaUnCompte] = useState(false);

  // Déterminer la langue
  const langueActive = params.lang === 'EN' ? 'EN' : 'FR';
  const t = translations[langueActive];

  useEffect(() => {
    verifierExistenceCompte();
  }, []);

  const verifierExistenceCompte = async () => {
    try {
      let idUnique = "";
      if (Platform.OS === 'android') {
        idUnique = Application.getAndroidId() || "";
      } else {
        const iosId = await Application.getIosIdForVendorAsync();
        idUnique = iosId || "";
      }

      const licenceStockee = await AsyncStorage.getItem('mon_id_expert');
      
      // Vérification
      if (licenceStockee !== null && licenceStockee !== "" && idUnique && licenceStockee.includes(idUnique.toUpperCase())) {
        setADejaUnCompte(true);
      } else {
        setADejaUnCompte(false);
      }
      
    } catch (e) {
      console.error("Erreur de vérification :", e);
      setADejaUnCompte(false);
    } finally {
      // On laisse un petit délai pour faire "pro"
      setTimeout(() => setChargement(false), 800);
    }
  };

  if (chargement) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0a5d68" />
        <Text style={{marginTop: 15, color: '#64748b', fontWeight: '500'}}>{t.loading}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MaterialCommunityIcons name="shield-check-outline" size={100} color="#0a5d68" />
      
      <Text style={styles.title}>{t.title}</Text>
      <Text style={styles.subtitle}>{t.subtitle}</Text>

      {aDejaUnCompte ? (
        <TouchableOpacity 
          style={styles.mainBtn} 
          onPress={() => router.push({ pathname: '/expert_dashboard', params: { lang: langueActive } })}
        >
          <View style={styles.btnContent}>
            <Text style={styles.btnText}>{t.loginBtn}</Text>
            <MaterialCommunityIcons name="login" size={24} color="#FFF" />
          </View>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity 
          style={styles.mainBtn} 
          onPress={() => router.push({ pathname: '/poster_expert', params: { lang: langueActive } })}
        >
          <View style={styles.btnContent}>
            <Text style={styles.btnText}>{t.createBtn}</Text>
            <MaterialCommunityIcons name="plus-circle-outline" size={24} color="#FFF" />
          </View>
        </TouchableOpacity>
      )}

      {/* Bouton retour en bas comme sur la page précédente */}
     <TouchableOpacity 
  onPress={() => router.back()}
  style={{
    marginTop: 40,
    width: 60,          // 🔥 largeur augmentée
    height: 60,         // 🔥 hauteur augmentée
    borderRadius: 30,   // pour garder le rond parfait
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4
  }}
>
  <Text style={{ 
    fontSize: 30,       // 🔥 flèche plus grande
    color: '#0a5d68', 
    fontWeight: 'bold' 
  }}>
    {'<'}
  </Text>
</TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB', justifyContent: 'center', alignItems: 'center', padding: 30 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FB' },
  title: { fontSize: 32, fontWeight: '900', color: '#0a5d68', marginTop: 10 },
  subtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', marginBottom: 60, marginTop: 10 },
  mainBtn: { backgroundColor: '#0a5d68', paddingVertical: 20, paddingHorizontal: 25, borderRadius: 20, width: '100%', elevation: 8, shadowColor: '#0a5d68', shadowOpacity: 0.3, shadowRadius: 10 },
  btnContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 18 },
  backBtn: { marginTop: 40, flexDirection: 'row', alignItems: 'center' },
  backText: { color: '#64748b', fontWeight: '600', fontSize: 16, marginLeft: 8, textDecorationLine: 'underline' }
});
