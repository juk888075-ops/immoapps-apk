import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, StatusBar, ActivityIndicator, Animated, Easing, ScrollView, Linking, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons'; // Ajouté pour l'icône de cadenas premium


// CONFIGURATION FIREBASE INTEGRÉE
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';
import * as Application from 'expo-application';
import AsyncStorage from '@react-native-async-storage/async-storage';
const verifierRole = async () => {
  try {
    const deviceId = await AsyncStorage.getItem('deviceId');

    if (!deviceId) return null;

    const q = query(
      collection(db, "users"),
      where("deviceId", "==", deviceId)
    );

    const snap = await getDocs(q);

    let role = null;

    snap.forEach(doc => {
      role = doc.data().role;
    });

    console.log("ROLE UTILISATEUR =", role);

    return role;
  } catch (error) {
    console.log("Erreur role:", error);
    return null;
  }
};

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

type LangueType = 'FR' | 'EN';

const translations = {
  FR: {
    loading: "Chargement",
    question: "Que souhaitez-vous faire aujourd'hui ?",
    vendeurTop: "VENDEUR",
    vendeurBottom: "PUBLIER",
    acheteurTop: "ACHETEUR",
    acheteurBottom: "RECHERCHER",
    passerCommandeTop: "PASSER UNE",
    passerCommandeBottom: "COMMANDE",
    voirCommandesTop: "VOIR LES",
    voirCommandesBottom: "COMMANDES",
    serviceClient: "Service Client",
    langueLabel: "Langues",
    frLabel: "Français",
    enLabel: "English",
    lockTitle: "Application Non Activée",
    lockSubtitle: "Votre appareil n'est pas autorisé à accéder aux services. Veuillez activer votre licence pour continuer.",
    lockBtn: "Activer ma licence"
  },
  EN: {
    loading: "Loading",
    question: "What would you like to do today?",
    vendeurTop: "SELLER",
    vendeurBottom: "PUBLISH",
    acheteurTop: "BUYER",
    acheteurBottom: "SEARCH",
    passerCommandeTop: "PLACE AN",
    passerCommandeBottom: "ORDER",
    voirCommandesTop: "VIEW",
    voirCommandesBottom: "ORDERS",
    serviceClient: "Customer Service",
    langueLabel: "Languages",
    frLabel: "French",
    enLabel: "English",
    lockTitle: "Application Not Activated",
    lockSubtitle: "Your device is not authorized to access the services. Please activate your license to continue.",
    lockBtn: "Activate my license"
  }
};

export default function HomeScreen() {
  const router = useRouter();
  const [isLoaded, setIsLoaded] = useState(false);
  const [progression, setProgression] = useState(0);
  const [langue, setLangue] = useState<LangueType>('FR'); 
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // NOUVEL ETAT POUR LE VERROU DE LICENCE
  const [licenceActive, setLicenceActive] = useState<boolean>(true); 

  const translateYLogo = useRef(new Animated.Value(-20)).current; 
  const translateYText = useRef(new Animated.Value(0)).current;   
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);
  useEffect(() => {
  const checkRole = async () => {
    const role = await verifierRole();

    console.log("ROLE ACTIF :", role);
  };

  checkRole();
}, []);

  const t = translations[langue] || translations.FR;

  const WHATSAPP_NUMBER = "237678525900"; 
  const contactWhatsApp = () => {
    const url = `whatsapp://send?phone=${WHATSAPP_NUMBER}&text=Bonjour, j'aimerais avoir des informations sur l'application i.`;
    Linking.openURL(url).catch(() => {
      alert("Vérifiez que WhatsApp est installé sur votre téléphone.");
    });
  };

  // FONCTION DE VERIFICATION FIREBASE
  const verifierLicenceAuDemarrage = async () => {
    try {
      let uniqueDeviceId = "id_simulation_dev";
      if (Platform.OS === 'android') {
        uniqueDeviceId = await Application.getAndroidId();
      } else if (Platform.OS === 'ios') {
        const iosId = await Application.getIosIdForVendorAsync();
        uniqueDeviceId = iosId ?? "id_ios_inconnu";
      }

      const q = query(collection(db, "users"), where("deviceId", "==", uniqueDeviceId));
      const querySnapshot = await getDocs(q);

      // Si l'appareil n'existe pas encore, on le laisse entrer (il s'enregistrera via choix-type.tsx)
      if (querySnapshot.empty) {
        setLicenceActive(true);
        setIsLoaded(true);
        return;
      }

      // Si l'appareil existe, on lit l'état réel de la licence
      let doubleCheck = false;
      querySnapshot.forEach((doc) => {
        const donnees = doc.data();
        if (donnees.licence_active === true) {
          doubleCheck = true;
        }
      });

      setLicenceActive(doubleCheck);
      setIsLoaded(true);
    } catch (error) {
      console.error("Erreur de contrôle :", error);
      // En cas d'erreur de connexion, on laisse passer ou on bloque selon ta préférence (ici on laisse passer)
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    let interval: any;
    let timer: any;

    interval = setInterval(() => {
      setProgression((prev) => {
        if (prev >= 1) {
          clearInterval(interval);
          // CORRECTION ICI : Au lieu de faire direct setIsLoaded(true), on check Firebase
          setTimeout(() => {
            verifierLicenceAuDemarrage();
          }, 400);
          return 1;
        }
        return prev + 0.1;
      });
    }, 150);

    if (isLoaded && licenceActive) { // On lance l'animation seulement si la licence est OK
      animationRef.current = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(translateYLogo, {
              toValue: 20,
              duration: 2500,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true
            }),
            Animated.timing(translateYText, {
              toValue: 10,
              duration: 2500,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true
            })
          ]),
          Animated.parallel([
            Animated.timing(translateYLogo, {
              toValue: -20,
              duration: 2500,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true
            }),
            Animated.timing(translateYText, {
              toValue: 0,
              duration: 2500,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true
            })
          ])
        ])
      );

      animationRef.current.start();

      timer = setTimeout(() => {
        if (animationRef.current) {
          animationRef.current.stop();
          Animated.parallel([
            Animated.spring(translateYLogo, {
              toValue: 0,
              friction: 9,
              tension: 20,
              useNativeDriver: true
            }),
            Animated.spring(translateYText, {
              toValue: 0,
              friction: 9,
              useNativeDriver: true
            })
          ]).start();
        }
      }, 5000);
    }

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
      if (animationRef.current) animationRef.current.stop();
    };
  }, [isLoaded, licenceActive]);

  const changerLangue = (l: LangueType) => {
    setLangue(l);
    setIsMenuOpen(false);
  };

  // 1. ÉCRAN DE CHARGEMENT INITIAL (TON CODE PARFAIT)
  if (!isLoaded) {
    return (
      <View style={styles.loaderContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0a5d68" />
        <Text style={styles.loaderLogoText}>i</Text>
        <ActivityIndicator size="large" color="#FFD700" style={{ marginVertical: 15 }} />
        <Text style={styles.loaderText}>{t.loading}... {Math.round(progression * 100)}%</Text>
      </View>
    );
  }

  // 2. ÉCRAN DE BLOCAGE PREMIUM (SI LA LICENCE EST SUR FALSE)
  if (!licenceActive) {
    return (
      <SafeAreaView style={styles.lockContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0a5d68" />
        {/* Remplace l'icône qui fâche par celle-ci */}
<MaterialCommunityIcons name="shield-lock-outline" size={130} color="#FFD700" style={{ marginBottom: 20 }} />
        
        <Text style={styles.lockTitle}>{t.lockTitle}</Text>
        <Text style={styles.lockSubtitle}>{t.lockSubtitle}</Text>

        <TouchableOpacity style={styles.lockButton} onPress={contactWhatsApp} activeOpacity={0.8}>
          <Text style={styles.lockButtonText}>{t.lockBtn}</Text>
          <MaterialCommunityIcons name="whatsapp" size={24} color="#0a5d68" />
        </TouchableOpacity>
        
        <Text style={styles.lockSignature}>edited by O I J GROUP</Text>
      </SafeAreaView>
    );
  }

  // 3. ÉCRAN D'ACCUEIL NORMAL (TON CODE EXISTANT SANS TOUCHE)
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a5d68" />

      {/* --- SÉLECTION DE LA LANGUE --- */}
      <View style={styles.languageContainer}>
        <TouchableOpacity style={styles.dropdownButton} onPress={() => setIsMenuOpen(!isMenuOpen)} activeOpacity={0.8}>
          <Text style={styles.dropdownButtonText}>{t.langueLabel}</Text>
          <View style={[styles.arrow, isMenuOpen && styles.arrowUpside]} />
        </TouchableOpacity>
        
        {isMenuOpen && (
          <View style={styles.menuBox}>
            <TouchableOpacity style={styles.menuItem} onPress={() => changerLangue('FR')}>
              <Text style={[styles.menuItemText, langue === 'FR' && styles.activeText]}>{t.frLabel}</Text>
            </TouchableOpacity>
            <View style={styles.separator} />
            <TouchableOpacity style={styles.menuItem} onPress={() => changerLangue('EN')}>
              <Text style={[styles.menuItemText, langue === 'EN' && styles.activeText]}>{t.enLabel}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* --- CONTENU --- */}
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false} showsVerticalScrollIndicator={false}>
        <View style={styles.centerBlock}>
         <Animated.Text
  style={[
    styles.logoSolo,
    { transform: [{ translateY: translateYLogo }] }
  ]}
>
  Bienvenue sur i
</Animated.Text>
          <Animated.View style={[styles.questionWrapper, { transform: [{ translateY: translateYText }] }]}>
            <Text style={styles.questionText}>{t.question}</Text>
          </Animated.View>
        </View>

        {/* CONTENEUR DES BOUTONS JUXTAPOSÉS ÉGAUX */}
        <View style={styles.buttonContainer}>
          
          {/* LIGNE 1 : VENDEUR & ACHETEUR */}
          <View style={styles.rowButtons}>
            <TouchableOpacity 
              style={[styles.boxButton, styles.miniButton, { marginRight: 12 }]} 
              activeOpacity={0.7}
              onPress={() => router.push({
                  pathname: '/choix-type',
                  params: { lang: langue }
              })}
            >
              <Text style={styles.primaryButtonText}>{t.vendeurTop}</Text>
              <View style={styles.innerTextDivider} />
              <Text style={styles.primaryButtonText}>{t.vendeurBottom}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.boxButton, styles.miniButton]} 
              activeOpacity={0.7}
              onPress={() => router.push({
                  pathname: '/dashboard',
                  params: { lang: langue }
              })}
            >
              <Text style={styles.primaryButtonText}>{t.acheteurTop}</Text>
              <View style={styles.innerTextDivider} />
              <Text style={styles.primaryButtonText}>{t.acheteurBottom}</Text>
            </TouchableOpacity>
          </View>

          {/* LIGNE 2 : PASSER COMMANDE & VOIR LES COMMANDES */}
          <View style={styles.rowButtons}>
            <TouchableOpacity 
              style={[styles.boxButton, styles.miniButton, { marginRight: 12 }]} 
              activeOpacity={0.7}
             onPress={async () => {
  let clientId = await AsyncStorage.getItem('deviceId');

  if (!clientId) {
    if (Platform.OS === 'android') {
      clientId = await Application.getAndroidId();
    } else {
      const iosId = await Application.getIosIdForVendorAsync();
      clientId = iosId ?? `client_${Date.now()}`;
    }

    await AsyncStorage.setItem('deviceId', clientId);

    console.log("CLIENT ID SAUVEGARDE =", clientId);
  }

  router.push({
    pathname: '/passer_commande',
    params: { lang: langue }
  });
}}
            >
              <Text style={styles.miniButtonText}>{t.passerCommandeTop}</Text>
              <View style={styles.innerTextDivider} />
              <Text style={styles.miniButtonText}>{t.passerCommandeBottom}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.boxButton, styles.miniButton]} 
              activeOpacity={0.7}
              onPress={() => router.push('/dashboard_client')}
            >
              <Text style={styles.miniButtonText}>{t.voirCommandesTop}</Text>
              <View style={styles.innerTextDivider} />
              <Text style={styles.miniButtonText}>{t.voirCommandesBottom}</Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>

      {/* --- FOOTER FIXED --- */}
      <View style={styles.footerContact}>
       <View style={styles.footerWrapper}>

  <TouchableOpacity
    style={styles.agentContainer}
    onPress={contactWhatsApp}
    activeOpacity={0.8}
  >
    <View style={styles.agentCircle}>
      <View style={styles.agentHead} />
      <View style={styles.agentBody} />
      <View style={styles.agentHeadset} />
      <View style={styles.agentMic} />
    </View>

    <Text style={styles.contactText}>
      {t.serviceClient}
    </Text>
  </TouchableOpacity>

  <Text style={styles.signatureText}>
    edited by O I J GROUP
  </Text>

</View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    backgroundColor: '#0a5d68',
    justifyContent: 'center',
    alignItems: 'center'
  },
  loaderLogoText: {
    fontSize: 110,
    fontWeight: '900',
    color: '#FFF'
  },
  loaderText: {
    color: '#FFFFFF',
    marginTop: 10,
    fontSize: 15,
    fontWeight: '600',
    opacity: 0.8
  },
  container: {
    flex: 1,
    backgroundColor: '#0a5d68'
  },
  // STYLES DE L'ÉCRAN DE BLOCAGE DE LICENCE
  lockContainer: {
    flex: 1,
    backgroundColor: '#0a5d68',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30
  },
  lockTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 15
  },
  lockSubtitle: {
    fontSize: 15,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
    opacity: 0.85,
    paddingHorizontal: 10
  },
  lockButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FFD700', // Joli bouton Or Jaune
    paddingVertical: 18, 
    borderRadius: 20, 
    width: '100%', 
    elevation: 5
  },
  lockButtonText: {
    color: '#0a5d68',
    fontWeight: 'bold',
    fontSize: 18
  },
  lockSignature: {
    position: 'absolute',
    bottom: 25,
    color: 'rgba(255,255,255,0.45)',
    fontSize: 10,
    fontStyle: 'italic'
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 110,
    justifyContent: 'center' 
  },
  languageContainer: {
    position: 'absolute',
    top: 50,
    right: 20,
    alignItems: 'flex-end',
    zIndex: 9999,
    elevation: 11
  },
  dropdownButton: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  dropdownButtonText: {
    color: '#0a5d68',
    fontWeight: 'bold',
    fontSize: 13,
    marginRight: 8
  },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 6,
    borderTopColor: '#0a5d68',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent'
  },
  arrowUpside: {
    transform: [{ rotate: '180deg' }]
  },
  menuBox: {
    position: 'absolute',
    top: 40,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    width: 130,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    overflow: 'hidden'
  },
  menuItem: {
    padding: 12,
    alignItems: 'center'
  },
  menuItemText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '500'
  },
  activeText: {
    color: '#0a5d68',
    fontWeight: 'bold'
  },
  separator: {
    height: 1,
    backgroundColor: '#F1F5F9',
    width: '90%',
    alignSelf: 'center'
  },
  centerBlock: {
    alignItems: 'center',
    marginTop: 200,
    marginBottom: 30
  },
  logoSolo: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.12)',
    textShadowOffset: { width: 0, height: 8 },
    textShadowRadius: 12
  },
  questionWrapper: {
    marginTop: 5,
    paddingHorizontal: 40
  },
  questionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontStyle: 'italic',
    textAlign: 'center',
    opacity: 0.85,
    fontWeight: '400'
  },
  buttonContainer: {
    paddingHorizontal: 20,
    width: '100%',
    marginTop: 55
  },
  rowButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  boxButton: {
    flex: 1,
    height: 95,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8
  },
  innerTextDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    width: '45%',
    marginVertical: 6
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center'
  },
  miniButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center'
  },
  miniButton: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 6,
    borderColor: 'rgba(237, 238, 227, 0.2)'
  },
  footerContact: {
    position: 'absolute',
    bottom: 25,
    width: '100%',
    alignItems: 'center'
  },
  contactLink: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 20
  },
  contactText: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 10,
    fontWeight: '500',
    opacity: 0.7
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 8
  },
  agentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -5,
    marginTop: 0,
    transform: [
      { scale: 0.9 },
      { translateY: 50 }
    ]
  },
  agentCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)'
  },
  agentHead: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
    marginBottom: 3
  },
  agentBody: {
    width: 20,
    height: 10,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    backgroundColor: '#FFFFFF'
  },
  agentHeadset: {
    position: 'absolute',
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 3,
    borderColor: 'transparent'
  },
  agentMic: {
    right: -10,
    bottom: 18,
    width: 8,
    height: 0,
    borderRadius: 2,
    backgroundColor: '#FFFFFF'
  },
  footerWrapper: {
    position: 'absolute',
    bottom: 25,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  signatureText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 10,
    fontStyle: 'italic',
    fontWeight: '400',
    transform: [{ translateY: 65 }]
  }
});



