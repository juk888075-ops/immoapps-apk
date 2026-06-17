import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const translations = {
  FR: {
    loading: "Vérification de sécurité...",
    title: "Espace Vendeur",
    subtitle: "Votre appareil est votre clé d'accès",
    loginBtn: "Accéder au Marché",
    postBtn: "Nouvelle Annonce",
    createBtn: "Publier une Annonce"
  },
  EN: {
    loading: "Security check...",
    title: "Seller Space",
    subtitle: "Your device is your access key",
    loginBtn: "Access Marketplace",
    postBtn: "New Ad",
    createBtn: "Publish an Ad"
  }
};

export default function ChoixVendeurMode() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [chargement, setChargement] = useState(true);
  const [aDejaUnCompte, setADejaUnCompte] = useState(false);

  const langueActive = params.lang === 'EN' ? 'EN' : 'FR';
  const t = translations[langueActive];
  const typeVendeur = params.typeVendeur; 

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

      const licenceStockee = await AsyncStorage.getItem('mon_vendeur_id');
      
      if (licenceStockee && idUnique && licenceStockee.includes(idUnique.toUpperCase())) {
        setADejaUnCompte(true);
      } else {
        setADejaUnCompte(false);
      }
    } catch (e) {
      setADejaUnCompte(false);
    } finally {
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
      
      <Text style={styles.title}>{typeVendeur || t.title}</Text>
      <Text style={styles.subtitle}>{t.subtitle}</Text>

      <View style={styles.buttonContainer}>
        {aDejaUnCompte ? (
          <>
            <TouchableOpacity 
              style={styles.mainBtn} 
              onPress={() => router.push({ pathname: '/dashboard', params: { lang: langueActive } })}
            >
              <View style={styles.btnContent}>
                <Text style={[styles.btnText, { color: '#FFD700' }]}>{t.loginBtn}</Text>
                <MaterialCommunityIcons name="store-marker-outline" size={28} color="#FFD700" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.mainBtn, styles.secondaryBtn]} 
              onPress={() => router.push({ pathname: '/poster', params: { ...params, lang: langueActive } })}
            >
              <View style={styles.btnContent}>
                <Text style={[styles.btnText, styles.secondaryBtnText]}>{t.postBtn}</Text>
                <MaterialCommunityIcons name="plus-circle" size={26} color="#0a5d68" />
              </View>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity 
            style={styles.mainBtn} 
            onPress={() => router.push({ pathname: '/poster', params: { ...params, lang: langueActive } })}
          >
            <View style={styles.btnContent}>
              <Text style={styles.btnText}>{t.createBtn}</Text>
              <MaterialCommunityIcons name="plus-circle-outline" size={26} color="#FFF" />
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Bouton retour simplifié avec juste l'icône < */}
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <MaterialCommunityIcons name="chevron-left" size={40} color="#64748b" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB', justifyContent: 'center', alignItems: 'center', padding: 30 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FB' },
  title: { fontSize: 32, fontWeight: '900', color: '#0a5d68', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', marginBottom: 40, marginTop: 10 },
  buttonContainer: { width: '100%', gap: 15 },
  mainBtn: { 
    backgroundColor: '#0a5d68', 
    paddingVertical: 20, 
    paddingHorizontal: 25, 
    borderRadius: 20, 
    width: '100%', 
    elevation: 8,
    shadowColor: '#0a5d68',
    shadowOpacity: 0.3,
    shadowRadius: 10
  },
  btnContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 18 },
  secondaryBtn: { backgroundColor: '#FFF', borderWidth: 2, borderColor: '#0a5d68', elevation: 4 },
  secondaryBtnText: { color: '#0a5d68' },
  backBtn: { marginTop: 50, padding: 10 }, // Espacement pour l'icône seule
});