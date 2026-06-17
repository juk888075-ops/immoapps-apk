import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, Image, ScrollView, TouchableOpacity, 
  Linking, SafeAreaView, Dimensions,Alert, Platform 
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function ExpertDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [expert, setExpert] = useState<any>(null);

  useEffect(() => {
    const chargerExpert = async () => {
      try {
        const stored = await AsyncStorage.getItem('liste_annonces');
        if (stored) {
          const data = JSON.parse(stored);
          const trouve = data.find((i: any) => i.id === id);
          setExpert(trouve);
        }
      } catch (e) {
        console.error("Erreur chargement détails:", e);
      }
    };
    chargerExpert();
  }, [id]);

if (!expert) {
  return (
    <View style={styles.loading}>
      <Text>Chargement du profil expert...</Text>
    </View>
  );
}

const faireAppel = () => {
if (!expert.telephone) {
Alert.alert("Numéro absent", "Cet expert n'a pas renseigné de numéro de téléphone.");
return;
}
// On nettoie le numéro pour ne garder que les chiffres et le +
const numNettoye = expert.telephone.replace(/[^0-9+]/g, '');
Linking.openURL(`tel:${numNettoye}`);
};
const ouvrirWhatsApp = () => {
  let net = expert.telephone.replace(/[^0-9]/g, '');
  if (!net.startsWith('237')) { net = '237' + net; }
  const message = `Bonjour ${expert.cabinet}, je vous contacte via ImmoApps...`;
  const url = `https://wa.me/${net}?text=${encodeURIComponent(message)}`;
  Linking.openURL(url).catch(() => Alert.alert("Erreur", "WhatsApp absent"));
};

const ouvrirGPS = () => {
  const latLng = `${expert.villeAnnonce}, ${expert.quartier}`;
  const url = Platform.select({
    ios: `maps:0,0?q=${expert.cabinet}@${latLng}`,
    android: `geo:0,0?q=${latLng}(${expert.cabinet})`
  });
  if (url) Linking.openURL(url);
};

  const expertises = JSON.parse(expert.typesExpert || "[]");
  const services = expert.servicesSelectionnes ? JSON.parse(expert.servicesSelectionnes) : [];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* HEADER COMPACT */}
        <View style={styles.headerBackground}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#0a5d68" />
          </TouchableOpacity>

          <View style={styles.profileImageContainer}>
            <Image 
              source={{ uri: expert.image || 'https://via.placeholder.com/150' }} 
              style={styles.profileImage} 
            />
            <View style={styles.verifiedBadgeOnPhoto}>
              <MaterialCommunityIcons name="check-decagram" size={20} color="#FFF" />
            </View>
          </View>
        </View>

        {/* CONTENU RESSERRÉ VERS LE HAUT */}
        <View style={styles.content}>
          <View style={styles.centeredHeader}>
            <Text style={styles.cabinetName}>{expert.cabinet}</Text>
            <View style={styles.licenceContainer}>
              <MaterialCommunityIcons name="certificate" size={14} color="#0a5d68" />
              <Text style={styles.licenceText}> N° {expert.vendeurId}</Text>
            </View>
          </View>

          <View style={styles.locationRow}>
            <MaterialCommunityIcons name="map-marker-radius" size={18} color="#64748b" />
            <Text style={styles.locationText}>{expert.villeAnnonce} - {expert.quartier}</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Domaines d'Expertise</Text>
          <View style={styles.badgeRow}>
            {expertises.map((item: string, index: number) => (
              <View key={index} style={styles.expertBadge}>
                <Text style={styles.expertBadgeText}>{item}</Text>
              </View>
            ))}
          </View>

          {services.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Services & Procédures</Text>
              <View style={styles.servicesBox}>
                {services.map((srv: string, idx: number) => (
                  <View key={idx} style={styles.serviceItem}>
                    <MaterialCommunityIcons name="check-circle-outline" size={14} color="#0d9488" />
                    <Text style={styles.serviceText}>{srv}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          <View style={styles.expBox}>
            <MaterialCommunityIcons name="briefcase-clock" size={22} color="#0a5d68" />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.expTitle}>{expert.experience || 0} Ans d'Expérience</Text>
              <Text style={styles.expSub}>Pratique professionnelle certifiée</Text>
            </View>
          </View>

          {/* ESPACE VIDE POUR LE SCROLL (Boutons remontés) */}
          <View style={{ height: 160 }} /> 
        </View>
      </ScrollView>

      {/* FOOTER FLOTTANT TRÈS REMONTÉ (bottom: 50) */}
      <View style={styles.footerActions}>
        <TouchableOpacity style={[styles.actionBtn, styles.btnGps]} onPress={ouvrirGPS}>
          <MaterialCommunityIcons name="google-maps" size={22} color="#FFF" />
          <Text style={styles.actionBtnText}>Itinéraire</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, styles.btnCall]} onPress={faireAppel}>
          <MaterialCommunityIcons name="phone-in-talk" size={22} color="#FFF" />
          <Text style={styles.actionBtnText}>Appeler</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, styles.btnWa]} onPress={ouvrirWhatsApp}>
          <MaterialCommunityIcons name="whatsapp" size={26} color="#FFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerBackground: { 
    width: '100%', 
    height: 130, 
    backgroundColor: '#F1FDFA', 
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backBtn: { position: 'absolute', top: 40, left: 15, backgroundColor: '#FFF', padding: 8, borderRadius: 20, elevation: 2 },
  profileImageContainer: {
    marginTop: 25, 
    elevation: 5,
  },
  profileImage: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: '#FFF' },
  verifiedBadgeOnPhoto: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0a5d68',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  content: { paddingHorizontal: 20, paddingTop: 5, backgroundColor: '#FFF' },
  centeredHeader: { alignItems: 'center', marginBottom: 2 },
  cabinetName: { fontSize: 20, fontWeight: '900', color: '#1e293b' },
  licenceContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e0f2f1', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 20, marginTop: 4 },
  licenceText: { fontSize: 10, fontWeight: 'bold', color: '#0a5d68' },
  
  locationRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 5 },
  locationText: { fontSize: 14, color: '#475569', marginLeft: 5, fontWeight: '600' },
  
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 10 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#0a5d68', marginBottom: 6 },
  
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 5 },
  expertBadge: { backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginRight: 6, marginBottom: 6, borderWidth: 1, borderColor: '#e2e8f0' },
  expertBadgeText: { fontSize: 11, color: '#475569', fontWeight: 'bold' },
  
  servicesBox: { backgroundColor: '#f8fafc', padding: 10, borderRadius: 12, marginBottom: 8 },
  serviceItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  serviceText: { fontSize: 13, color: '#334155', marginLeft: 8 },
  
  expBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0FDFA', padding: 10, borderRadius: 12, borderWidth: 1, borderColor: '#ccfbf1' },
  expTitle: { fontSize: 14, fontWeight: 'bold', color: '#134e4a' },
  expSub: { fontSize: 11, color: '#0d9488' },
  
  footerActions: { 
    position: 'absolute', 
    bottom: 50, // BARRE REMONTÉE ICI
    width: '94%', 
    alignSelf: 'center',
    flexDirection: 'row', 
    padding: 10, 
    backgroundColor: '#FFF',
    borderRadius: 20,
    justifyContent: 'space-between',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 48, borderRadius: 12 },
  btnGps: { backgroundColor: '#3b82f6', flex: 1.2, marginRight: 8 },
  btnCall: { backgroundColor: '#0a5d68', flex: 1.2, marginRight: 8 },
  btnWa: { backgroundColor: '#25D366', width: 48 },
  actionBtnText: { color: '#FFF', fontWeight: 'bold', marginLeft: 5, fontSize: 13 }
});