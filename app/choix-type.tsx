import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator, Platform, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// 1. IMPORTS FIREBASE ET EXPO DEVICE
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs, updateDoc, doc, addDoc } from 'firebase/firestore';
import * as Application from 'expo-application';

const firebaseConfig = {
  apiKey: "AIzaSyAxoD1NqDlc3IgTRKooGgB7utuL8dGFNVE",
  authDomain: "immoapps-e4834.firebaseapp.com",
  projectId: "immoapps-e4834",
  storageBucket: "immoapps-e4834.firebasestorage.app",
  messagingSenderId: "622623059942",
  appId: "1:622623059942:android:19994cdd62fb3a5ce6b027"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const translations = {
  FR: {
    title: "Vous êtes ?",
    subtitle: "Choisissez votre profil pour continuer",
    proprietaire: "Propriétaire",
    agent: "Agent Immobilier",
    expert: "Expert Foncier",
    lockedProfile: "🔒 Profil verrouillé. Contactez le service client pour changer de statut.",
  },
  EN: {
    title: "Who are you?",
    subtitle: "Choose your profile to continue",
    proprietaire: "Owner",
    agent: "Real Estate Agent",
    expert: "Land Expert",
    lockedProfile: "🔒 Profile locked. Contact customer service to change your status.",
  }
};

export default function ChoixType() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [chargement, setChargement] = useState(true);
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false); 
  
  // NOUVEAUX ETATS POUR VERROUILLER LES ENTRÉES FRAUDULEUSES
  const [roleExistant, setRoleExistant] = useState<string | null>(null);
  const [docIdExistant, setDocIdExistant] = useState<string | null>(null);

  const langueActive = params.lang === 'EN' ? 'EN' : 'FR';
  const t = translations[langueActive];

  useEffect(() => {
    const verifierProfilExistant = async () => {
      try {
        let uniqueDeviceId = "id_simulation_dev";
        if (Platform.OS === 'android') {
          const androidId = await Application.getAndroidId();
          uniqueDeviceId = androidId ?? "id_android_inconnu";
        } else if (Platform.OS === 'ios') {
          const iosId = await Application.getIosIdForVendorAsync();
          uniqueDeviceId = iosId ?? "id_ios_inconnu";
        }

        // On cherche si cet appareil a déjà un compte
        const q = query(collection(db, "users"), where("deviceId", "==", uniqueDeviceId));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          // L'appareil existe déjà ! On récupère son rôle actuel et son ID de document
          querySnapshot.forEach((document) => {
            setRoleExistant(document.data().role);
            setDocIdExistant(document.id);
          });
        }
      } catch (error) {
        console.error("Erreur vérification appareil :", error);
      } finally {
        setChargement(false);
      }
    };

    verifierProfilExistant();
  }, []);

  // 2. LA FONCTION SÉCURISÉE (PAS DE DOUBLONS)
  const gererSelection = async (type: string) => {
    setEnregistrementEnCours(true);
    try {
      let uniqueDeviceId = "id_simulation_dev";
      if (Platform.OS === 'android') {
        const androidId = await Application.getAndroidId();
        uniqueDeviceId = androidId ?? "id_android_inconnu";
      } else if (Platform.OS === 'ios') {
        const iosId = await Application.getIosIdForVendorAsync();
        uniqueDeviceId = iosId ?? "id_ios_inconnu";
      }

      let cibleDocId = docIdExistant;

      if (docIdExistant) {
        // SCÉNARIO A : L'appareil existe déjà, on met juste à jour son rôle (licence inchangée)
        const userDocRef = doc(db, "users", docIdExistant);
        await updateDoc(userDocRef, {
          role: type,
          date_modification: new Date().toISOString()
        });
        console.log("Fiche mise à jour sur Firebase ! Rôle modifié pour : ", type);
      } else {
        // SCÉNARIO B : Tout premier clic historique sur ce téléphone, on crée le document
        const docRef = await addDoc(collection(db, "users"), {
          role: type,
          deviceId: uniqueDeviceId,
          licence_active: false, 
          date_creation: new Date().toISOString()
        });
        cibleDocId = docRef.id;
        console.log("Nouvelle fiche de sécurité créée sur Firebase ! ID : ", docRef.id);
      }

      // Redirection vers l'écran suivant
      if (type === "Expert Foncier") {
        router.push({
          pathname: "/choix-expert-mode",
          params: { ...params, typeVendeur: type, lang: langueActive, userId: cibleDocId }
        });
      } else {
        router.push({
          pathname: "/choix-vendeur-mode",
          params: { ...params, typeVendeur: type, lang: langueActive, userId: cibleDocId }
        });
      }
    } catch (error) {
      console.error("Erreur Firebase : ", error);
      Alert.alert("Erreur", "Impossible de se connecter à la base de données. Vérifiez votre connexion.");
    } finally {
      setEnregistrementEnCours(false);
    }
  };

  if (chargement || enregistrementEnCours) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0a5d68" />
        {enregistrementEnCours && <Text style={styles.loadingText}>Configuration de votre profil...</Text>}
      </View>
    );
  }

  // Permet de savoir si un bouton spécifique doit être grisé ou non
  const estDesactive = (nomDuBouton: string) => {
    if (roleExistant === null) return false; // Premier accès : rien n'est bloqué
    return roleExistant !== nomDuBouton; // Bloqué si ce n'est pas le rôle déjà choisi
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <MaterialCommunityIcons name="account-circle-outline" size={100} color="#0a5d68" />
        
        <Text style={styles.title}>{t.title}</Text>
        <Text style={styles.subtitle}>{t.subtitle}</Text>

        <View style={styles.buttonContainer}>
          
          {/* OPTION PROPRIÉTAIRE */}
          <TouchableOpacity 
            style={[styles.mainBtn, estDesactive("Propriétaire") && styles.disabledBtn]} 
            onPress={() => gererSelection("Propriétaire")}
            disabled={estDesactive("Propriétaire")}
          >
            <View style={styles.btnContent}>
              <Text style={[styles.btnText, { color: '#FFD700' }, estDesactive("Propriétaire") && styles.disabledText]}>
                {t.proprietaire}
              </Text>
              <MaterialCommunityIcons name="home-account" size={28} color={estDesactive("Propriétaire") ? "#94a3b8" : "#FFD700"} />
            </View>
          </TouchableOpacity>

          {/* OPTION AGENT */}
          <TouchableOpacity 
            style={[styles.mainBtn, estDesactive("Agent immobilier") && styles.disabledBtn]} 
            onPress={() => gererSelection("Agent immobilier")}
            disabled={estDesactive("Agent immobilier")}
          >
            <View style={styles.btnContent}>
              <Text style={[styles.btnText, { color: '#FFD700' }, estDesactive("Agent immobilier") && styles.disabledText]}>
                {t.agent}
              </Text>
              <MaterialCommunityIcons name="badge-account-horizontal" size={28} color={estDesactive("Agent immobilier") ? "#94a3b8" : "#FFD700"} />
            </View>
          </TouchableOpacity>

          {/* OPTION EXPERT */}
          <TouchableOpacity 
            style={[styles.mainBtn, estDesactive("Expert Foncier") && styles.disabledBtn]} 
            onPress={() => gererSelection("Expert Foncier")}
            disabled={estDesactive("Expert Foncier")}
          >
            <View style={styles.btnContent}>
              <Text style={[styles.btnText, { color: '#FFF' }, estDesactive("Expert Foncier") && styles.disabledText]}>
                {t.expert}
              </Text>
              <MaterialCommunityIcons name="shield-check" size={28} color={estDesactive("Expert Foncier") ? "#94a3b8" : "#FFF"} />
            </View>
          </TouchableOpacity>
        </View>

        {/* TEXTE D'AVERTISSEMENT ANTI-TRICHE */}
        {roleExistant && (
          <Text style={styles.lockedText}>{t.lockedProfile}</Text>
        )}

        {/* Bouton retour minimaliste < */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialCommunityIcons name="chevron-left" size={45} color="#64748b" />
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FB' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  title: { fontSize: 32, fontWeight: '900', color: '#0a5d68', marginTop: 10, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', marginBottom: 50, marginTop: 10 },
  loadingText: { marginTop: 15, color: '#0a5d68', fontWeight: '600' }, 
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
  btnText: { fontWeight: 'bold', fontSize: 18 },
  backBtn: { marginTop: 40, padding: 10 },
  
  // STYLES ADAPTÉS POUR LE RENDU GRISÉ DES TRICHEURS
  disabledBtn: {
    backgroundColor: '#e2e8f0', // Gris clair éteint
    elevation: 0,
    shadowOpacity: 0,
    borderWidth: 1,
    borderColor: '#cbd5e1'
  },
  disabledText: {
    color: '#94a3b8' // Texte gris ardoise discret
  },
  lockedText: {
    marginTop: 25,
    fontSize: 13,
    color: '#ef4444', // Rouge sécurité élégant
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 15,
    lineHeight: 18
  }
});