import React, { useState, useEffect, useRef, useMemo } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { Marker } from 'react-native-maps';
import ImageViewing from "react-native-image-viewing";
import { MaterialIcons } from '@expo/vector-icons';

import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';

import { ResizeMode, Video } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';


import {
  Alert,
  Dimensions,
  FlatList,
 
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  Animated,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator
} from 'react-native';

// 🔥 FIREBASE (IMPORTANT - AJOUTÉ)
import { collection, getDocs, query, where, doc, orderBy,updateDoc, limit,startAfter,Timestamp,deleteDoc, } from 'firebase/firestore';
import { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import * as Application from 'expo-application';
// Import des fonctions Firebase
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
type Annonce = {
  id: string;
  titreAnnonce?: string;
  prixAnnonce?: string;
  typeBien?: string;
  villeAnnonce?: string;
  quartierAnnonce?: string;
  images?: string[];
  video?: string;
  dateCreation?: any;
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
export const auth = getAuth(app);
export const db = getFirestore(app);

const { width } = Dimensions.get('window');
const getTransactionStyle = (type: string, titre: string) => {
  const t = (type + " " + titre).toLowerCase();
  if (t.includes('coloc')) return { bg: '#9b59b6', label: 'Colocation' }; 
  if (t.includes('locat')) return { bg: '#3498db', label: 'Location' };    
  if (t.includes('vente')) return { bg: '#e67e22', label: 'Vente' };          
  return { bg: '#0a5d68', label: 'Annonce' };                     
};
const DRAPEAUX = {
  'Sénégal': '🇸🇳',
  'Cameroun': '🇨🇲',
  'Côte d\'Ivoire': '🇨🇮',
  'Gabon': '🇬🇦',
  'Tous': '🌍'
};

const ANNONCES_EXISTANTES = [
  {
    id: '101',
    titreAnnonce: "Toyota RAV4 2018",
    paysAnnonce: "Cameroun",
    prixAnnonce: "12,000,000 FCFA",
    villeAnnonce: "Douala",
    quartierAnnonce: "Akwa",
    typeBien: "🚗 Toyota RAV4 | Automatique | Essence | Immatriculée",
    typeTransaction: "Vente",
    descriptionAnnonce: "Voiture très propre, climatisée d'origine.",
    images: ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2'],
    vendeurId: "VEN-8821",
    whatsappVendeur: "237600000000",
    video: "https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4",
    avance: "0",
    caution: "0",
    latitude: "4.0511",
    longitude: "9.7679",
    chambres: 0
  },
  {
    id: '102',
    titreAnnonce: "Terrain Titré 500m²",
    paysAnnonce: "Cameroun",
    prixAnnonce: "50,000 FCFA/m²",
    villeAnnonce: "Yaoundé",
    quartierAnnonce: "Olembé",
    typeBien: "Terrain Titré | Plat | Morcelable | 500m²",
    typeTransaction: "Vente",
    descriptionAnnonce: "Terrain prêt pour construction immédiate.",
    images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef'],
    vendeurId: "VEN-3301",
    whatsappVendeur: "237600000000",
    avance: "0",
    caution: "0",
    latitude: "3.8480",
    longitude: "11.5021",
    chambres: 0
  }
];

const verifierDateAnnonce = (dateAnnonceStr: string | undefined, filtre: string): boolean => {
  if (filtre === 'tous') return true;

  // Si la date n'existe pas
  if (!dateAnnonceStr) return false;

  const maintenant = new Date();
  const aujourdhui = new Date(
    maintenant.getFullYear(),
    maintenant.getMonth(),
    maintenant.getDate()
  );

  const jourEnMs = 24 * 60 * 60 * 1000;

  // ✅ Utilise la vraie date de l'annonce
  const dateAnnonce = new Date(dateAnnonceStr);

  if (filtre === 'aujourdhui') {
    return dateAnnonce.toDateString() === aujourdhui.toDateString();
  }

  if (filtre === 'hier') {
    const hier = new Date(aujourdhui.getTime() - jourEnMs);
    return dateAnnonce.toDateString() === hier.toDateString();
  }

  if (filtre === 'semaine') {
    const ilYa7Jours = new Date(aujourdhui.getTime() - (7 * jourEnMs));

    return (
      dateAnnonce >= ilYa7Jours &&
      dateAnnonce <= maintenant
    );
  }

  if (filtre === 'mois') {
    return (
      dateAnnonce.getMonth() === maintenant.getMonth() &&
      dateAnnonce.getFullYear() === maintenant.getFullYear()
    );
  }

  if (filtre === 'annee') {
    return dateAnnonce.getFullYear() === maintenant.getFullYear();
  }

  return true;
};

export default function DashboardPage() {

  const [filtreEtat, setFiltreEtat] = useState('Tous');
  const [vueMode, setVueMode] = useState<'liste' | 'carte'>('liste');
  const [sousTypeVisible, setSousTypeVisible] = useState(false);
  const [sousType, setSousType] = useState('');
  const [tri, setTri] = useState('recent');
  const [filtreDate, setFiltreDate] = useState('tous');
  const params = useLocalSearchParams();
  const { role } = params;
  const router = useRouter();
  const [paysFiltre, setPaysFiltre] = useState('Tous');
  const [recherche, setRecherche] = useState('');
  const [filtreNature, setFiltreNature] = useState('Tous');
  const [categorieFiltre, setCategorieFiltre] = useState('Toutes');
  const [villeFiltre, setVilleFiltre] = useState('Toutes');
  const [rechercheVille, setRechercheVille] = useState('');
  const [recherchePays, setRecherchePays] = useState('');
  const [rechercheBien, setRechercheBien] = useState('');
  const [transactionFiltre, setTransactionFiltre] = useState('Toutes'); 
  const [prixMax, setPrixMax] = useState(''); 
  const [modalFiltreVisible, setModalFiltreVisible] = useState(false);
  const [chargementGPS, setChargementGPS] = useState(false);
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [filtreVendeur, setFiltreVendeur] = useState('Tous');
  const [positionActuelle, setPositionActuelle] = useState<any>(null);
  const [rayonFiltre, setRayonFiltre] = useState<number | null>(null);
  const [filtresExpanded, setFiltresExpanded] = useState(false);
  const [animationValue] = useState(new Animated.Value(0));
  const [imageVisible, setImageVisible] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [imagesViewer, setImagesViewer] = useState<any[]>([]);
 const [annonces, setAnnonces] = useState<Annonce[]>([]);
const [loading, setLoading] = useState(false);
const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
const [hasMore, setHasMore] = useState(true);
const [loadingMore, setLoadingMore] = useState(false);
const [showScrollHint, setShowScrollHint] = useState(true);



const chargerPlusAnnonces = async () => {
 if (!lastDoc || loadingMore || !hasMore) return;

  setLoadingMore(true);

  const q = query(
    collection(db, "annonces"),
    orderBy("dateCreation", "desc"),
    startAfter(lastDoc),
    limit(20)
  );

  const snap = await getDocs(q);

  const newLast = snap.docs[snap.docs.length - 1];
  setLastDoc(newLast);

  const data = snap.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  }));

setToutesLesAnnonces(prev => {
  const idsExistants = new Set(prev.map(i => i.id));
  const nouveaux = data.filter(i => !idsExistants.has(i.id));
  return [...prev, ...nouveaux];
});

  if (snap.docs.length < 20) {
    setHasMore(false);
  }

  setLoadingMore(false);
};

const chargerAnnonces = async () => {
  setLoading(true);

  const q = query(
    collection(db, "annonces"),
    orderBy("dateCreation", "desc"),
    limit(20)
  );

  const snap = await getDocs(q);

  const lastVisible = snap.docs[snap.docs.length - 1];
  setLastDoc(lastVisible);

 const data = snap.docs.map(doc => ({
  id: doc.id,
  ...doc.data(),
}));

setToutesLesAnnonces(data);
setHasMore(true);
console.log("ANNONCES FIRESTORE :", data);

  setLoading(false);
};

  const ouvrirGalerie = (images: string[], index: number) => {
    const formattedImages = images.map((img) => ({ uri: img }));
    setImagesViewer(formattedImages);
    setImageIndex(index);
    setImageVisible(true);
  };

  const [modalStatsVisible, setModalStatsVisible] = useState(false);
  const scrollRef = useRef(null);
  const scrollIndex = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!scrollRef.current) return;
      scrollIndex.current += 1;
      if (scrollIndex.current >= 5) {
        scrollIndex.current = 0;
      }
      (scrollRef.current as any)?.scrollTo({
        x: scrollIndex.current * 130,
        animated: true
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

const verifierDate = (
  dateInput: any,
  periode: string
): boolean => {
  if (!dateInput || periode === 'tous') return true;

  // 🔥 CORRECTION : gérer Firestore Timestamp (objet avec .toDate() ou .seconds)
  let dateAnnonce: Date;
  if (dateInput && typeof dateInput.toDate === 'function') {
    dateAnnonce = dateInput.toDate();
  } else if (dateInput && typeof dateInput === 'object' && 'seconds' in dateInput) {
    dateAnnonce = new Date(dateInput.seconds * 1000);
  } else {
    dateAnnonce = new Date(dateInput);
  }

  if (isNaN(dateAnnonce.getTime())) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const annonceDay = new Date(dateAnnonce);
  annonceDay.setHours(0, 0, 0, 0);

  const diffDays = Math.floor(
    (today.getTime() - annonceDay.getTime()) / (1000 * 60 * 60 * 24)
  );

  switch (periode) {
    case 'aujourdhui':
      return diffDays === 0;

    case 'hier':
      return diffDays === 1;

    case 'semaine':
      return diffDays >= 0 && diffDays <= 7;

    case 'mois':
      return dateAnnonce.getMonth() === today.getMonth() &&
             dateAnnonce.getFullYear() === today.getFullYear();

    case 'annee':
      return dateAnnonce.getFullYear() === today.getFullYear();

    default:
      return true;
  }
};
  const [annonceSelectionnee, setAnnonceSelectionnee] = useState<any>(null);
  const [favoris, setFavoris] = useState<string[]>([]);
  const [voirUniquementFavoris, setVoirUniquementFavoris] = useState(false);
  const [vueEspaceVendeur, setVueEspaceVendeur] = useState(false);
  const [voirMesVentes, setVoirMesVentes] = useState(false);
  const [rechercheMesAnnonces, setRechercheMesAnnonces] = useState('');
  const [filtreMaison, setFiltreMaison] = useState('Tous');
  const [annonceAModifier, setAnnonceAModifier] = useState<any>(null);
  const flatListRef = useRef<FlatList>(null);
  const [nouveauPrix, setNouveauPrix] = useState('');
  const [nouveauTitre, setNouveauTitre] = useState('');
  const [vendeurNom, setVendeurNom] = useState('Vendeur Certifié');
  const [vendeurPhoto, setVendeurPhoto] = useState('https://via.placeholder.com/150');
  const [toutesLesAnnonces, setToutesLesAnnonces] = useState<any[]>([]);
  const [showSaveCnf, setShowSaveCnf] = useState(false);
  const [monVendeurId, setMonVendeurId] = useState('VEN-CHARGEMENT...');

  const [roleVendeurActuel, setRoleVendeurActuel] = useState<string>('Particulier');
const [userDocId, setUserDocId] = useState<string | null>(null);


  useEffect(() => {


    
   const initPage = async () => {
  await chargerAnnonces();
  setChargement(false);
};
    initPage();

    const chargerProfil = async () => {
      try {
        const n = await AsyncStorage.getItem('nom_vendeur');
       const p = await AsyncStorage.getItem('vendeur_photo');
        let id = await AsyncStorage.getItem('mon_vendeur_id');
        if (!id) {
          id = 'VEN-' + Math.floor(Math.random() * 900000 + 100000);
          await AsyncStorage.setItem('mon_vendeur_id', id);
        }
        setMonVendeurId(id);
        if (n) setVendeurNom(n);
        if (p) setVendeurPhoto(p);
        // 🔥 RÉCUPÉRATION DU RÔLE DEPUIS FIRESTORE (users)
let deviceId = "id_simulation_dev";
if (Platform.OS === 'android') {
  deviceId = await Application.getAndroidId() ?? deviceId;
} else if (Platform.OS === 'ios') {
  const iosId = await Application.getIosIdForVendorAsync();
  deviceId = iosId ?? deviceId;
}

const qUser = query(collection(db, "users"), where("deviceId", "==", deviceId));
const userSnap = await getDocs(qUser);

userSnap.forEach((document) => {
  setRoleVendeurActuel(document.data().role || 'Particulier');
  setUserDocId(document.id);
  if (document.data().cabinet) setVendeurNom(document.data().cabinet);
});

        // 🔥 FIRESTORE UNIQUEMENT (ANNONCES)
      
       
      } catch (e) {
        console.log(e);
      }
    };
    chargerProfil();
  }, []);

 const choisirPhoto = async () => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (status !== 'granted') {
    Alert.alert("Permission", "Accès à la galerie requis.");
    return;
  }

  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });

  if (!result.canceled) {
    const uri = result.assets[0].uri;

    // ✅ 1. affichage immédiat
    setVendeurPhoto(uri);

    try {
      // ✅ 2. sauvegarde persistante
      await AsyncStorage.setItem('vendeur_photo', uri);
    } catch (e) {
      console.log("Erreur sauvegarde photo :", e);
    }
  }
};

  const calculerDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  };

  const activerPresDeChezMoi = async () => {
    try {
      setChargementGPS(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permission refusée", "Activez la localisation.");
        return;
      }
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setPositionActuelle(location.coords);
      setRayonFiltre(5);
    } catch (e) {
      Alert.alert("Erreur", "Impossible de récupérer votre position.");
    } finally {
      setChargementGPS(false);
    }
  };

  const toggleFiltres = () => {
    const toValue = filtresExpanded ? 0 : 1;
    setFiltresExpanded(!filtresExpanded);
    Animated.spring(animationValue, {
      toValue,
      useNativeDriver: false,
      tension: 100,
      friction: 8,
    }).start();
  };

  const annoncesFiltrees = useMemo(() => {
    return toutesLesAnnonces.filter(item => {
      const rechercheClean = recherche.toLowerCase().trim();
      const matchVendeur =
        filtreVendeur === 'Tous' ||
        item.roleVendeur?.toLowerCase().includes(filtreVendeur.toLowerCase());
         const matchDate = verifierDate(item.dateCreation, filtreDate);
      const contenuTexte = `${item.titreAnnonce} ${item.typeBien} ${item.descriptionAnnonce || ''}`.toLowerCase();
      const matchEtat =
        filtreEtat === 'Tous' ||
        item.typeBien?.toLowerCase().includes(filtreEtat.toLowerCase());
      const titre = item.titreAnnonce?.toLowerCase() || "";
      const type = item.typeBien?.toLowerCase() || "";
      const typeBienNettoye = item.typeBien?.toLowerCase().split('|')[0] || "";
      const villeDeLannonce = item.villeAnnonce?.toLowerCase().trim() || "";
      const quartier = item.quartierAnnonce?.toLowerCase() || "";
  const extrairePrix = (valeur: string | number | undefined | null): number => {
  if (!valeur) return 0;
  
  // On s'assure de convertir en string pour utiliser les méthodes de chaîne
  const str = valeur.toString();
  
  // On utilise la regex pour ne garder que les chiffres au début
  const match = str.replace(/\s/g, '').match(/^\d+/);
  
  const nombre = match ? parseInt(match[0], 10) : 0;
  
  return nombre;
};
      const prixAnnonceNet = extrairePrix(item.prixAnnonce);
      const limiteMax = extrairePrix(prixMax);
      const matchRecherche =
        titre.includes(rechercheClean) ||
        type.includes(rechercheClean) ||
        villeDeLannonce.includes(rechercheClean) ||
        quartier.includes(rechercheClean);
      const matchPays =
        paysFiltre === 'Tous' ||
        (item.paysAnnonce?.toLowerCase().trim() === paysFiltre.toLowerCase().trim());
      const matchVille =
        villeFiltre === 'Toutes' ||
        villeDeLannonce === villeFiltre.toLowerCase().trim();
      const matchCategorie =
        categorieFiltre === 'Toutes' ||
        item.typeBien?.toLowerCase().includes(categorieFiltre.toLowerCase());
      const matchNature =
        filtreNature === 'Tous' ||
        typeBienNettoye.includes(filtreNature.toLowerCase());
      const matchFavoris =
        !voirUniquementFavoris || favoris.includes(item.id);
      const matchPrix =
        prixMax === '' || prixAnnonceNet <= limiteMax;
      const matchTransaction =
        transactionFiltre === 'Toutes' ||
        item.typeTransaction?.toLowerCase().includes(transactionFiltre.toLowerCase());
      const matchProximite = !rayonFiltre || !positionActuelle ? true : (() => {
        const lat = parseFloat(item.latitude);
        const lon = parseFloat(item.longitude);
        if (isNaN(lat) || isNaN(lon)) return false;
        const distance = calculerDistance(
          positionActuelle.latitude, 
          positionActuelle.longitude, 
          lat, 
          lon
        );
        return distance <= rayonFiltre;
      })();
      const matchMaison =
        filtreMaison === 'Tous' ||
        contenuTexte.includes(filtreMaison.toLowerCase().trim());
      return (
        matchRecherche &&
        matchPays &&
        matchVille &&
        matchCategorie &&
        matchNature &&
        matchFavoris &&
        matchPrix &&
        matchTransaction &&
        matchProximite &&
        matchVendeur &&
        matchMaison &&
        matchDate &&
        matchEtat
      );
    });
  }, [
    toutesLesAnnonces,
    recherche,
    prixMax,
    paysFiltre,
    villeFiltre,
    categorieFiltre,
    filtreNature,
    voirUniquementFavoris,
    favoris,
    transactionFiltre,
    rayonFiltre,
    filtreVendeur,
    filtreEtat,
    filtreMaison
  ]);

  const ouvrirGPS = (item: any) => {
    const lat = item.latitude || "4.0511";
    const lon = item.longitude || "9.7679";
    const label = encodeURIComponent(item.titreAnnonce);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lon}`,
      android: `geo:0,0?q=${lat},${lon}(${label})`
    });
    if (url) { Linking.openURL(url).catch(() => Alert.alert("Erreur", "Impossible d'ouvrir la carte.")); }
  };

  const toggleFavori = (id: string) => {
    if (favoris.includes(id)) { setFavoris(favoris.filter(favId => favId !== id)); } 
    else { setFavoris([...favoris, id]); }
  };

  const noterAnnonce = async (idAnnonce: string, note: number) => {
    const nouvelleListe = toutesLesAnnonces.map(a => {
      if (a.id === idAnnonce) {
        const anciennesNotes = a.notes || [];
        const nouvellesNotes = [...anciennesNotes, note];
        const somme = nouvellesNotes.reduce((a, b) => a + b, 0);
        const moyenne = somme / nouvellesNotes.length;
        return { ...a, notes: nouvellesNotes, noteMoyenne: moyenne };
      }
      return a;
    });
    setToutesLesAnnonces(nouvelleListe);
    await AsyncStorage.setItem('liste_annonces', JSON.stringify(nouvelleListe));
    Alert.alert("Merci !", "Votre note a été enregistrée.");
  };

  const ouvrirAnnonceEtCompterVue = async (item: any) => {
    setAnnonceSelectionnee(item);
    const nouvelleListe = toutesLesAnnonces.map(a => {
      if (a.id === item.id) {
        return { ...a, vues: (a.vues || 0) + 1 };
      }
      return a;
    });
    setToutesLesAnnonces(nouvelleListe);
    try {
      await AsyncStorage.setItem('liste_annonces', JSON.stringify(nouvelleListe));
    } catch (e) {
      console.log("Erreur sauvegarde vues", e);
    }
  };

 

const supprimerAnnonce = (id: string) => {
  Alert.alert(
    "Supprimer l'annonce",
    "Voulez-vous vraiment retirer cette publication ?",
    [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          try {
            // ✅ Suppression dans Firestore
            await deleteDoc(doc(db, "annonces", id));

            // ✅ Mise à jour de l'état local
           console.log("Avant suppression :", toutesLesAnnonces.length);

setToutesLesAnnonces(prev => {
  const resultat = prev.filter(a => a.id !== id);

  console.log("Après suppression :", resultat.length);

  return resultat;
});

            Alert.alert("Succès", "Annonce supprimée.");
          } catch (e) {
            Alert.alert("Erreur", "Impossible de supprimer l'annonce.");
            console.log(e);
          }
        }
      }
    ]
  );
};

  const envoyerWhatsApp = (item: any) => {
    const numeroSecretaire = "237683406313";
    const msgSecretaire =
`Bonjour 👋

Un (e) client (e) souhaite  :

🏠 Bien : ${item.titreAnnonce}

👤 Type vendeur : ${item.roleVendeur}

💰 Prix : ${item.prixAnnonce}

📍 Ville : ${item.villeAnnonce}

📞 Numéro vendeur : ${item.whatsappVendeur}

━━━━━━━━━━━━━━

🆔 Référence annonce :
${item.id || item._id || 'Non disponible'}`;

    Linking.openURL(
      `whatsapp://send?phone=${numeroSecretaire}&text=${encodeURIComponent(msgSecretaire)}`
    );

    setTimeout(() => {
      Alert.alert(
        "Contacter directement",
        `Voulez-vous aussi contacter directement ${item.roleVendeur === 'Propriétaire' ? 'le propriétaire' : "l'agent immobilier"} ?`,
        [
          { text: "Non", style: "cancel" },
          {
            text: "Oui",
            onPress: () => {
              const msgVendeur =
`Bonjour 👋

Je vous contacte concernant :

🏠 ${item.titreAnnonce}

💰 Prix : ${item.prixAnnonce}

📍 Ville :
${item.villeAnnonce}

📌 Quartier :
${item.quartierAnnonce || 'Non précisé'}

📝 Description :
${item.descriptionAnnonce || 'Aucune description'}


━━━━━━━━━━━━━━

🆔 Référence annonce :
${item.id || item._id || 'Non disponible'}

Est-ce toujours disponible ?`;

              Linking.openURL(
                `whatsapp://send?phone=${item.whatsappVendeur}&text=${encodeURIComponent(msgVendeur)}`
              );
            }
          }
        ]
      );
    }, 3000);
  };

  const partagerAnnonce = async (item: any) => {
    try {
      const message = `Regarde cette annonce :\n\n🔥 *${item.titreAnnonce}*\n💰 Prix : ${item.prixAnnonce}\n📍 Ville : ${item.villeAnnonce}\n\nContacte le vendeur via WhatsApp : https://wa.me/${item.whatsappVendeur}`;
      await Share.share({ message });
    } catch (error) { Alert.alert("Erreur", "Impossible de partager l'annonce."); }
  };

  if (chargement || loading) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#0a5d68" />
      <Text style={{ marginTop: 10 }}>
        Chargement des annonces...
      </Text>
    </View>
  );
}

  if (annonceAModifier) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setAnnonceAModifier(null)}>
            <Text style={{ fontSize: 18, color: '#0a5d68', fontWeight: 'bold' }}>Annuler</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Modifier l'annonce</Text>
        </View>
        <ScrollView style={{ padding: 20 }}>
          <Text style={{ marginBottom: 8, fontWeight: 'bold', color: '#333' }}>Titre de l'annonce :</Text>
          <TextInput style={styles.searchBar} value={nouveauTitre} onChangeText={setNouveauTitre} />
          <Text style={{ marginBottom: 8, fontWeight: 'bold', color: '#333', marginTop: 15 }}>Prix :</Text>
          <TextInput style={styles.searchBar} value={nouveauPrix} onChangeText={setNouveauPrix} />
          <TouchableOpacity 
            style={[styles.whatsappBtn, { marginTop: 30 }]} 
            onPress={() => {
              setToutesLesAnnonces(prev => prev.map(a => a.id === annonceAModifier.id ? { ...a, titreAnnonce: nouveauTitre, prixAnnonce: nouveauPrix } : a));
              setAnnonceAModifier(null);
              Alert.alert("Succès", "L'annonce a été mise à jour !");
            }}
          >
            <Text style={styles.whatsappBtnText}>Enregistrer les modifications</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (voirMesVentes) {
    const mesAnnonces = toutesLesAnnonces.filter(a => {
      const matchVendeur = a.vendeurId === monVendeurId;
      const matchRecherche = 
        a.titreAnnonce?.toLowerCase().includes(rechercheMesAnnonces.toLowerCase()) || 
        a.typeBien?.toLowerCase().includes(rechercheMesAnnonces.toLowerCase());
   const matchDate = verifierDate(a.dateCreation, filtreDate);
      return matchVendeur && matchRecherche && matchDate;
    });

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={{
            padding: 15,
            backgroundColor: '#FFF',
            borderBottomWidth: 1,
            borderColor: '#F0F0F0'
          }}>
            <View style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              justifyContent: 'space-between' 
            }}>
              <TouchableOpacity 
                onPress={() => setVoirMesVentes(false)}
                style={{ backgroundColor: '#F1F5F9', padding: 8, borderRadius: 20 }}
              >
                <MaterialIcons name="arrow-back" size={22} color="#0a5d68" />
              </TouchableOpacity>
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#0a5d68' }}>
                Mes Publications
              </Text>
              <View style={{ width: 30 }} />
            </View>
          </View>

          <View style={{ paddingHorizontal: 15, paddingTop: 10, backgroundColor: '#FFF' }}>
            <Text style={{ fontSize: 13, color: '#64748b', fontWeight: '600' }}>
              {mesAnnonces.length > 0 
                ? `${mesAnnonces.length} annonce${mesAnnonces.length > 1 ? 's' : ''}`
                : "Aucune annonce"
              }
              {rechercheMesAnnonces !== '' ? ` • "${rechercheMesAnnonces}"` : ""}
            </Text>
            <View style={{ 
              flexDirection: 'row', 
              backgroundColor: '#0a5d68', 
              marginTop: 15,
              borderRadius: 20, 
              padding: 18, 
              justifyContent: 'space-between',
              elevation: 5
            }}>
              <View>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>TOTAL VUES</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ color: '#FFF', fontSize: 24, fontWeight: 'bold', marginRight: 6 }}>
                    {mesAnnonces.reduce((total, a) => total + (a.vues || 0), 0)}
                  </Text>
                  <MaterialIcons name="visibility" size={22} color="#A7F3D0" />
                </View>
              </View>
              <View style={{ width: 1, backgroundColor: 'rgba(255,255,255,0.2)' }} />
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>TOP ANNONCE</Text>
                <Text style={{ color: '#FFF', fontSize: 13 }} numberOfLines={1}>
                  {mesAnnonces.length > 0 
                    ? mesAnnonces.reduce((p, c) => ((p.vues || 0) > (c.vues || 0)) ? p : c).titreAnnonce 
                    : '---'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#F8FAFC',
          borderRadius: 12,
          borderWidth: 1,
          borderColor: '#E2E8F0',
          paddingHorizontal: 10
        }}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#F8FAFC',
            borderRadius: 12,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            paddingHorizontal: 10
          }}>
            <View style={{ width: 28, height: 28, marginRight: 8, justifyContent: 'center', alignItems: 'center' }}>
              <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: '#0a5d68', backgroundColor: '#E6F4F6' }} />
              <View style={{ position: 'absolute', width: 5, height: 5, borderRadius: 3, backgroundColor: '#FFF', top: 5, left: 5, opacity: 0.7 }} />
              <View style={{ position: 'absolute', width: 10, height: 2, backgroundColor: '#0a5d68', transform: [{ rotate: '45deg' }], bottom: 4, right: 2, borderRadius: 2 }} />
            </View>
            <TextInput
              style={{ flex: 1, paddingVertical: 10, fontSize: 14, color: '#1A1C1E' }}
              placeholder="Chercher dans mes annonces..."
              placeholderTextColor="#94A3B8"
              value={rechercheMesAnnonces}
              onChangeText={setRechercheMesAnnonces}
            />
          </View>
        </View>

        <View style={{ backgroundColor: '#FFF', paddingVertical: 12, borderBottomWidth: 1, borderColor: '#F1F5F9' }}>
          <Text style={{ fontSize: 11, fontWeight: '800', marginLeft: 15, color: '#94A3B8', marginBottom: 10, letterSpacing: 1 }}>
            FILTRER PAR PÉRIODE
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15 }}>
            {[
              { id: 'tous', label: 'Tout' },
              { id: 'aujourdhui', label: "Aujourd'hui" },
              { id: 'hier', label: 'Hier' },
              { id: 'semaine', label: '1 Semaine' },
              { id: 'mois', label: 'Ce mois' },
              { id: 'annee', label: 'Année' },
            ].map((p) => (
              <TouchableOpacity
                key={p.id}
                onPress={() => setFiltreDate(p.id)}
                style={{
                  backgroundColor: filtreDate === p.id ? '#0a5d68' : '#F8FAFC',
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                  borderRadius: 20,
                  marginRight: 10,
                  borderWidth: 1,
                  borderColor: filtreDate === p.id ? '#0a5d68' : '#E2E8F0'
                }}
              >
                <Text style={{ color: filtreDate === p.id ? '#FFF' : '#475569', fontSize: 12, fontWeight: '700' }}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>





        <FlatList
        
          data={mesAnnonces}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 15 }}
          renderItem={({ item }) => {
            // ✅ CORRECTION : lecture depuis item.images (tableau Cloudinary)
            const imageUri = Array.isArray(item.images) && item.images.length > 0
              ? item.images[0]
              : 'https://via.placeholder.com/150';

            return (
              <View style={[styles.card, { flexDirection: 'row', height: 120 }]}>
                <Image 
                  source={{ uri: imageUri }} 
                  style={{ width: 100, height: '100%' }} 
                />
                <View style={{ flex: 1, padding: 10, justifyContent: 'space-between' }}>
                  <View>
                    <Text style={[styles.cardTitle, { fontSize: 14 }]} numberOfLines={1}>{item.titreAnnonce}</Text>
                    <Text style={{ fontSize: 12, color: '#666', marginTop: 2, marginBottom: 4 }}>
                      📍 {item.villeAnnonce} • {item.quartierAnnonce}
                    </Text>
                    <Text style={[styles.cardPrice, { fontSize: 13 }]}>{item.prixAnnonce}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <TouchableOpacity 
                      onPress={() => { 
                        setAnnonceAModifier(item); 
                        setNouveauTitre(item.titreAnnonce); 
                        setNouveauPrix(item.prixAnnonce); 
                      }}
                      style={{ backgroundColor: '#E8F2F3', padding: 5, borderRadius: 5 }}
                    >
                      <Text style={{ color: '#0a5d68', fontSize: 12, fontWeight: 'bold' }}>Modifier ✏️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => supprimerAnnonce(item.id)}
                      style={{ backgroundColor: '#FFF5F5', padding: 5, borderRadius: 5 }}
                    >
                      <Text style={{ color: '#FF4757', fontSize: 12, fontWeight: 'bold' }}>Supprimer 🗑️</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={<Text style={styles.emptyText}>Aucune annonce trouvée.</Text>}
        />
      </SafeAreaView>
    );
  }

  if (vueEspaceVendeur) {
    return (
      <SafeAreaView style={styles.container}>
     <View style={{ flex: 1, backgroundColor: '#FFF' }}>
         <View style={{ 
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingHorizontal: 20,
 
  backgroundColor: '#FFF',
  borderBottomWidth: 1,
  borderColor: '#F1F5F9'
}}>
       <TouchableOpacity 
  onPress={() => setVueEspaceVendeur(false)}
  activeOpacity={0.3}
  style={{
    backgroundColor: '#F1F5F9',
    padding: 8,
    borderRadius: 10,
    marginRight: 10,
  }}
>
  <MaterialIcons name="arrow-back" size={24} color="#0a5d68" />
</TouchableOpacity>
            <Text style={{ fontSize: 17, fontWeight: '700', color: '#0a5d68', letterSpacing: -0.3 }}>Mon Espace Vendeur</Text>
            <View style={{ width: 40 }} />
          </View>

          {showSaveCnf ? (
            <View style={{ 
              backgroundColor: '#DCFCE7', paddingVertical: 8, paddingHorizontal: 20, 
              flexDirection: 'row', justifyContent: 'center', alignItems: 'center', 
              borderBottomWidth: 1, borderColor: '#BBF7D0' 
            }}>
              <MaterialIcons name="check-circle" size={16} color="#15803D" style={{ marginRight: 6 }} />
              <Text style={{ color: '#15803D', fontSize: 13, fontWeight: '600' }}>Profil enregistré avec succès</Text>
            </View>
          ) : null}

          <ScrollView style={{ flex: 1, backgroundColor: '#F8FAFC', paddingHorizontal: 20 }} showsVerticalScrollIndicator={false}>
            <View style={{ 
              backgroundColor: '#FFF', borderRadius: 20, padding: 24, alignItems: 'center', 
              marginTop: 20, borderWidth: 1, borderColor: '#E2E8F0', 
              shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, 
              shadowOpacity: 0.03, shadowRadius: 8, elevation: 2 
            }}>
              <TouchableOpacity onPress={choisirPhoto} activeOpacity={0.85}>
                <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
                  <Image source={{ uri: vendeurPhoto }} style={{ width: 96, height: 96, borderRadius: 48 }} />
                  <View style={{ position: 'absolute', bottom: 0, right: 0, backgroundColor: '#0a5d68', borderRadius: 14, width: 28, height: 28, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF' }}>
                    <MaterialIcons name="photo-camera" size={14} color="#FFF" />
                  </View>
                </View>
              </TouchableOpacity>
             <TextInput 
  style={{ 
    fontSize: 18, 
    fontWeight: '700', 
    color: '#0F172A', 
    marginTop: 16, 
    borderBottomWidth: 1.5, 
    borderColor: '#0a5d68', 
    paddingBottom: 4, 
    width: '85%', 
    textAlign: 'center' 
  }}
  value={vendeurNom}
  onChangeText={async (text) => {
    setVendeurNom(text);

    try {
      await AsyncStorage.setItem('nom_vendeur', text);
    } catch (e) {
      console.log("Erreur sauvegarde nom :", e);
    }
  }}
  placeholder="Nom de votre vitrine"
  placeholderTextColor="#94A3B8"
/>
              <Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B', marginTop: 10, backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 }}>
                ID Boutique : {monVendeurId}
              </Text>
<View style={{ marginTop: 8, backgroundColor: '#E8F2F3', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 }}>
  <Text style={{ fontSize: 12, fontWeight: '700', color: '#0a5d68' }}>
    {roleVendeurActuel === 'Agent immobilier' ? '🏠 Agent Immobilier'
      : roleVendeurActuel === 'Propriétaire' ? '🔑 Propriétaire'
      : roleVendeurActuel === 'Expert Foncier' ? '📋 Expert Foncier'
      : '👤 Particulier'}
  </Text>
</View>

            </View>

            <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B', marginTop: 25, marginBottom: 12, letterSpacing: 0.5 }}>MA GESTION</Text>

            <TouchableOpacity 
              style={{ backgroundColor: '#0a5d68', paddingVertical: 15, paddingHorizontal: 16, borderRadius: 14, marginBottom: 12, shadowColor: '#0a5d68', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 }}
              activeOpacity={0.9}
             onPress={() => router.push({
  pathname: '/poster',
  params: { typeVendeur: roleVendeurActuel, lang: params.lang || 'FR' }
})}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <MaterialIcons name="add-circle-outline" size={20} color="#FFF" />
                <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 14, marginLeft: 8 }}>Publier une nouvelle annonce</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={{ backgroundColor: '#FFF', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
              activeOpacity={0.7}
              onPress={() => setVoirMesVentes(true)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialIcons name="format-list-bulleted" size={20} color="#334155" />
                <Text style={{ fontWeight: '600', color: '#334155', marginLeft: 10, fontSize: 14 }}>Gérer mes annonces</Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity 
              disabled={true}
              style={{ backgroundColor: '#F1F5F9', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', opacity: 0.6 }}
              onPress={() => setModalStatsVisible(true)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialIcons name="insert-chart-outlined" size={20} color="#94A3B8" />
                <Text style={{ fontWeight: '600', color: '#94A3B8', marginLeft: 10, fontSize: 14 }}>Voir mes statistiques (Bientôt)</Text>
              </View>
              <MaterialIcons name="lock-outline" size={18} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={{ backgroundColor: '#FFF1F2', paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: '#FECDD3', marginTop: 20, marginBottom: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
              activeOpacity={0.7}
              onPress={() => setVueEspaceVendeur(false)}
            >
              <MaterialIcons name="logout" size={18} color="#F43F5E" style={{ marginRight: 8 }} />
              <Text style={{ color: '#F43F5E', fontWeight: '600', fontSize: 14, textAlign: 'center' }}>Quitter le mode vendeur</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  if (annonceSelectionnee) {
    const item = annonceSelectionnee;
    const type = (item.typeBien || '').toLowerCase();
    const isTerrainLike = type.includes('terrain') || type.includes('station service');
    const isVehicle = type.includes('voiture') || type.includes('moto') || type.includes('tricycle');
    const isExpert = (item.typeVendeur || '').toLowerCase() === 'expert';

    // ✅ CORRECTION : lecture depuis item.images (tableau Cloudinary)
    const images: string[] = Array.isArray(item.images) ? item.images : [];

    return (
      <SafeAreaView style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <TouchableOpacity 
            style={styles.backButtonDetail} 
            onPress={() => setAnnonceSelectionnee(null)}
          >
            <MaterialIcons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>

          {!isExpert && (
            <View>
              {images.length === 1 && (
                <TouchableOpacity onPress={() => { setImagesViewer(images.map(u => ({ uri: u }))); setImageIndex(0); setImageVisible(true); }}>
                  <Image source={{ uri: images[0] }} style={{ width, height: 220, resizeMode: 'cover' }}/>
                </TouchableOpacity>
              )}
              {images.length === 2 && (
                <View style={{ flexDirection: 'row' }}>
                  {images.map((uri, index) => (
                    <TouchableOpacity key={index} onPress={() => { setImagesViewer(images.map(u => ({ uri: u }))); setImageIndex(index); setImageVisible(true); }} style={{ flex: 1, marginLeft: index > 0 ? 2 : 0 }}>
                      <Image source={{ uri }} style={{ width: '100%', height: 180, resizeMode: 'cover' }}/>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              {images.length === 3 && (
                <View>
                  <TouchableOpacity onPress={() => { setImagesViewer(images.map(u => ({ uri: u }))); setImageIndex(0); setImageVisible(true); }}>
                    <Image source={{ uri: images[0] }} style={{ width, height: 160, resizeMode: 'cover' }} />
                  </TouchableOpacity>
                  <View style={{ flexDirection: 'row', marginTop: 2 }}>
                    {images.slice(1).map((uri, index) => (
                      <TouchableOpacity key={index} onPress={() => { setImagesViewer(images.map(u => ({ uri: u }))); setImageIndex(index + 1); setImageVisible(true); }} style={{ flex: 1, marginLeft: index > 0 ? 2 : 0 }}>
                        <Image source={{ uri }} style={{ width: '100%', height: 150, resizeMode: 'cover' }} />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
              {images.length >= 4 && (
                <View>
                  <TouchableOpacity onPress={() => { setImagesViewer(images.map(u => ({ uri: u }))); setImageIndex(0); setImageVisible(true); }}>
                    <Image source={{ uri: images[0] }} style={{ width, height: 220, resizeMode: 'cover' }} />
                  </TouchableOpacity>
                  <View style={{ flexDirection: 'row', marginTop: 2 }}>
                    {images.slice(1, 3).map((uri, index) => (
                      <TouchableOpacity key={index} onPress={() => { setImagesViewer(images.map(u => ({ uri: u }))); setImageIndex(index + 1); setImageVisible(true); }} style={{ flex: 1, marginLeft: index > 0 ? 2 : 0 }}>
                        <Image source={{ uri }} style={{ width: '100%', height: 150, resizeMode: 'cover' }} />
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity 
                      onPress={() => { setImagesViewer(images.map(u => ({ uri: u }))); setImageIndex(3); setImageVisible(true); }} 
                      style={{ flex: 1, marginLeft: 2, position: 'relative' }}
                    >
                      <Image source={{ uri: images[3] }} style={{ width: '100%', height: 150, resizeMode: 'cover' }} />
                      {images.length > 4 && (
                        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
                          <Text style={{ color: '#FFF', fontSize: 22, fontWeight: '800' }}>+{images.length - 4}</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              <ImageViewing
                images={imagesViewer}
                imageIndex={imageIndex}
                visible={imageVisible}
                onRequestClose={() => setImageVisible(false)}
              />
            </View>
          )}

          <View style={styles.content}>
            <View style={styles.detailHeader}>
              <Text style={styles.typeTag}>
                {isExpert ? " " : (item.typeBien?.split('|')[0] || item.typeBien)}
              </Text>
              {!isExpert && (
                <TouchableOpacity onPress={() => toggleFavori(item.id)}>
                  <Text style={{ fontSize: 32 }}>{favoris.includes(item.id) ? '❤️' : '🤍'}</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.titre}>{isExpert ? " " : (item.titreAnnonce || " ")}</Text>

            {!isExpert && (
              <>
                <Text style={styles.location}>📍 {item.villeAnnonce || ''}, {item.quartierAnnonce || ''}</Text>
                <Text style={styles.prix}>{item.prixAnnonce || ' '}</Text>

                <View style={styles.specBox}>
                  <Text style={styles.specTitle}>Détails du bien :</Text>
                  {isTerrainLike ? (
                    <>
                      <Text style={styles.specText}>📏 Superficie : {item.superficie || 'N/A'} m²</Text>
                      <Text style={styles.specText}>⛰️ Relief : {item.relief || 'Plat'}</Text>
                      <Text style={styles.specText}>📜 Statut : {item.statutTerrain || 'N/A'}</Text>
                      <View style={{ backgroundColor: '#E8F2F3', padding: 8, borderRadius: 5, marginTop: 5 }}>
                        <Text style={{ fontWeight: 'bold', color: '#0a5d68' }}>
                          📑 Titre Foncier : {item.numTitreFoncier || item.titreFoncier || 'Non fourni'}
                        </Text>
                      </View>
                      <Text style={styles.specText}>✍️ Signataires : {item.nbSignataires || '1'}</Text>
                    </>
                  ) : isVehicle ? (
                    <>
                      <Text style={styles.specText}>🚗 Modèle : {item.titreAnnonce}</Text>
                      <View style={{ backgroundColor: '#E8F2F3', padding: 8, borderRadius: 5, marginTop: 5 }}>
                        <Text style={{ fontWeight: 'bold', color: '#0a5d68' }}>⚙️ Caractéristiques du véhicule</Text>
                      </View>
                    </>
                  ) : (
                    <>
                      <View style={{ backgroundColor: '#E8F2F3', padding: 8, borderRadius: 5, marginTop: 5 }}>
                        <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#0a5d68' }}>Type : {item.typeBien}</Text>
                      </View>
                      {item.chambres > 0 && (
                        <View style={{ backgroundColor: '#E8F2F3', padding: 8, borderRadius: 5, marginTop: 5 }}>
                          <Text style={{ fontWeight: 'bold', color: '#0a5d68' }}>🛏️ Chambres : {item.chambres}</Text>
                        </View>
                      )}
                      {item.typeTransaction?.toLowerCase().includes('locat') && 
                       !item.typeBien?.toLowerCase().includes('meublé') && 
                       !item.typeBien?.toLowerCase().includes('hôtel') && (
                        <View style={{ marginTop: 8 }}>
                          <View style={{ backgroundColor: '#E8F2F3', padding: 8, borderRadius: 5, marginTop: 5 }}>
                            <Text style={{ fontWeight: 'bold', color: '#27ae60' }}>💰 Avance : {item.avance || 0} mois</Text>
                          </View>
                          <View style={{ backgroundColor: '#E8F2F3', padding: 8, borderRadius: 5, marginTop: 5 }}>
                            <Text style={{ fontWeight: 'bold', color: '#27ae60' }}>🛡️ Caution : {item.caution ? `${item.caution} mois` : 'Aucune'}</Text>
                          </View>
                        </View>
                      )}
                    </>
                  )}
                </View>

                {item.fraisVisite && item.fraisVisite !== '0' && (
                  <View style={{ backgroundColor: '#E8F2F3', padding: 8, borderRadius: 5, marginTop: 5 }}>
                    <Text style={{ fontWeight: 'bold', color: '#0a5d68' }}>🧾 Frais de visite/dossier : {item.fraisVisite} FCFA</Text>
                  </View>
                )}

                {/* ✅ CORRECTION VIDEO : lecture depuis item.video (Cloudinary) */}
                {(item.video || item.videoPerso) ? (
                  <View style={styles.videoSection}>
                    <Text style={styles.sectionTitle}>🎥 Vidéo de présentation</Text>
                    <Video 
                      source={{ uri: item.video || item.videoPerso }} 
                      style={styles.videoPlayer} 
                      useNativeControls 
                      resizeMode={ResizeMode.CONTAIN} 
                    />
                  </View>
                ) : null}

                <View style={{ marginTop: 10, borderRadius: 16, backgroundColor: '#FFF', shadowColor: '#0a5d68', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 8, borderWidth: 1, borderColor: '#E2E8F0', overflow: 'hidden' }}>
                  <View style={{ backgroundColor: '#0a5d68', paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 16 }}>📋</Text>
                    <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15, marginLeft: 8, letterSpacing: 0.5 }}>Description / Commodités</Text>
                  </View>
                  <View style={{ padding: 16, backgroundColor: '#F8FAFC' }}>
                    <Text style={{ fontSize: 14, color: '#334155', lineHeight: 24, fontWeight: '500' }}>{item.descriptionAnnonce}</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 }}>
                  <TouchableOpacity 
                    style={[styles.smallBtn, { backgroundColor: '#25D366', flex: 1, marginRight: 5 }]} 
                    onPress={() => envoyerWhatsApp(item)}
                  >
                    <Text style={styles.smallBtnText}>WhatsApp</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.smallBtn, { backgroundColor: '#0a5d68', flex: 1, marginHorizontal: 5 }]} 
                    onPress={() => {
                      const numeroSecretaire = "237683406313";
                      const msgSecretaire =
`Bonjour 👋

Un (e) client (e) souhaite appeler :

🏠 Bien : ${item.titreAnnonce}
👤 Type vendeur : ${item.roleVendeur}
💰 Prix : ${item.prixAnnonce}
📍 Ville : ${item.villeAnnonce}
📞 Numéro vendeur : ${item.whatsappVendeur}

━━━━━━━━━━━━━━

🆔 Référence : ${item.id || 'Non disponible'}`;
                      Linking.openURL(`whatsapp://send?phone=${numeroSecretaire}&text=${encodeURIComponent(msgSecretaire)}`);
                      setTimeout(() => {
                        Alert.alert(
                          "Appeler directement",
                          `Voulez-vous appeler directement ${item.roleVendeur === 'Propriétaire' ? 'le propriétaire' : "l'agent immobilier"} ?`,
                          [
                            { text: "Non", style: "cancel" },
                            { text: "Appeler", onPress: () => Linking.openURL(`tel:${item.whatsappVendeur}`) }
                          ]
                        );
                      }, 3000);
                    }}
                  >
                    <Text style={styles.smallBtnText}>Appeler</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.smallBtn, { backgroundColor: '#F1F5F9', flex: 1, marginLeft: 5 }]} 
                    onPress={() => ouvrirGPS(item)}
                  >
                    <Text style={[styles.smallBtnText, { color: '#475569' }]}>Itinéraire</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.divider} />
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
          <Text style={[styles.headerTitle, { fontSize: 26, marginRight: 10 }]}>Marché 🛒</Text>

          
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0', marginRight: 10 }}>
            <Text style={{ fontSize: 14, color: '#0a5d68', fontWeight: '900' }}>{annoncesFiltrees.length}</Text>
            <Text style={{ fontSize: 12, color: '#0a5d68', marginLeft: 5, fontWeight: 'bold' }}>Offres disponibles</Text>
          </View>
          {params.role !== 'acheteur' && (
            <TouchableOpacity onPress={() => setVueEspaceVendeur(true)} style={{ alignItems: 'center' }}>
              <MaterialIcons name="business-center" size={38} color="#0a5d68" />
              <Text style={{ fontSize: 7, color: '#0a5d68', marginTop: 2, fontWeight: '600' }}>Mon espace</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#0a5d68', paddingHorizontal: 10 }}>
          <MaterialIcons name="search" size={18} color="#0a5d68" style={{ marginRight: 6 }} />
          <TextInput
            style={{ flex: 1, paddingVertical: 6, fontSize: 13, color: '#1A1C1E' }}
            placeholder="Recherchez de manière générale"
            placeholderTextColor="#999"
            value={recherche}
            onChangeText={setRecherche}
          />
          {recherche !== '' && (
            <TouchableOpacity onPress={() => setRecherche('')} style={{ marginTop: -4 }}>
              <Text style={{ fontSize: 14, color: '#0a5d68' }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15, alignItems: 'center' }}>
          <TextInput 
            style={{ flex: 1, backgroundColor: '#FFF', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, fontSize: 13, borderWidth: 1, borderColor: '#0a5d68', color: '#1A1C1E' }} 
            placeholder="Prix Max (FCFA)" 
            placeholderTextColor="#999"
            keyboardType="numeric" 
            textContentType="none"
            autoComplete="off"
            value={prixMax} 
            onChangeText={(texte) => {
              const chiffresSeuls = texte.replace(/[^0-9]/g, '');
              const texteFormate = chiffresSeuls.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
              setPrixMax(texteFormate);
            }} 
          />
          <TouchableOpacity 
            style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#0a5d68', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, justifyContent: 'center', elevation: 2 }}
            onPress={() => setModalFiltreVisible(true)}
          >
            <MaterialIcons name="tune" size={16} color="#FFF" />
            <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '700', marginLeft: 5 }}>Filtres</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <TouchableOpacity
            onPress={() => setFiltresOuverts(!filtresOuverts)}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 5, transform: [{ translateY: -12 }] }}
          >
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0a5d68' }}>
              {filtresOuverts ? '🔼 Masquer les filtres' : '🔽 Afficher les filtres'}
            </Text>
            {(filtreNature !== 'Tous' || filtreVendeur !== 'Tous' || rayonFiltre || voirUniquementFavoris) && (
              <View style={{ backgroundColor: '#FF4757', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, marginLeft: 8 }}>
                <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '700' }}>Actif</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              if (rayonFiltre) { setRayonFiltre(null); setPositionActuelle(null); } 
              else { activerPresDeChezMoi(); }
            }}
            style={{ flexDirection: 'row', alignItems: 'center', transform: [{ translateY: -12 }, { translateX: -30 }] }}
          >
            {chargementGPS ? (
              <ActivityIndicator size="small" color="#0a5d68" style={{ marginRight: 4 }} />
            ) : (
              <MaterialIcons name="near-me" size={16} color={rayonFiltre ? '#0a5d68' : '#94A3B8'} style={{ marginRight: 4 }} />
            )}
            <Text style={{ fontSize: 13, fontWeight: '700', color: rayonFiltre ? '#0a5d68' : '#94A3B8' }}>
              {chargementGPS ? 'Recherche...' : rayonFiltre ? `${rayonFiltre}km ✅` : 'Près de moi'}
            </Text>
          </TouchableOpacity>
        </View>

        {filtresOuverts && (
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, paddingHorizontal: 5, position: 'relative', height: 40 }}>
              <TouchableOpacity
                onPress={() => setVoirUniquementFavoris(!voirUniquementFavoris)}
                style={{ flexDirection: 'row', alignItems: 'center', position: 'absolute', left: 5, top: -16 }}
              >
                <MaterialIcons name={voirUniquementFavoris ? "favorite" : "favorite-border"} size={16} color="#FF4757" style={{ marginRight: 4 }} />
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#FF4757' }}>
                  {voirUniquementFavoris ? "Voir tout" : `Favoris (${favoris.length})`}
                </Text>
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', alignItems: 'center', position: 'absolute', right: 50, top: -16 }}>
                {['Propriétaire', 'Agent immo'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setFiltreVendeur(type)}
                    style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 15, marginLeft: 8, backgroundColor: filtreVendeur === type ? (type === 'Propriétaire' ? '#27ae60' : '#2980b9') : '#F1F5F9' }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: filtreVendeur === type ? '#FFF' : '#475569' }}>{type}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {rayonFiltre && (
          <View style={{ flexDirection: 'row', marginTop: -2, gap: 8, marginLeft: 5, transform: [{ translateY: -15 }] }}>
            {[1, 5, 10, 20].map(r => (
              <TouchableOpacity
                key={r}
                onPress={() => setRayonFiltre(r)}
                style={{ paddingHorizontal: 12, paddingVertical: 2, borderRadius: 20, backgroundColor: rayonFiltre === r ? '#0a5d68' : '#F1F5F9', borderWidth: 1, borderColor: rayonFiltre === r ? '#0a5d68' : '#E2E8F0' }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: rayonFiltre === r ? '#FFF' : '#475569' }}>{r}km</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

       
      </View>

      <FlatList
       ref={flatListRef}
        data={annoncesFiltrees}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 10 }}
        onEndReached={chargerPlusAnnonces}
onEndReachedThreshold={0.5}

// 👇 ICI TU AJOUTES ÇA
  onScroll={(event) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const contentHeight = event.nativeEvent.contentSize.height;
    const layoutHeight = event.nativeEvent.layoutMeasurement.height;

    const isBottom = offsetY + layoutHeight >= contentHeight - 50;

    setShowScrollHint(!isBottom);
  }}

  scrollEventThrottle={16}

        ListHeaderComponent={!voirUniquementFavoris ? (
          <View style={styles.propSection}>
            <View style={{ marginTop: 10, marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, marginBottom: 10, transform: [{ translateY: -15 }] }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: '#1A1C1E' }}>À la une ✨</Text>
                <Text style={{ fontSize: 12, color: '#0a5d68', fontWeight: '600' }}>Les 5 dernières annonces</Text>
              </View>

              <ScrollView
                ref={scrollRef}
                horizontal
                pagingEnabled
                snapToInterval={130}
                decelerationRate="fast"
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingLeft: 15 }}
              >
                {toutesLesAnnonces.slice(0, 5).map((item, index) => {
                  // ✅ CORRECTION : lecture depuis item.images (tableau Cloudinary)
                  const imagePrincipale = Array.isArray(item.images) && item.images.length > 0
                    ? item.images[0]
                    : 'https://via.placeholder.com/150';

                  return (
                    <TouchableOpacity 
                      key={item.id?.toString() || index.toString()}
                      onPress={() => ouvrirAnnonceEtCompterVue(item)}
                      onLongPress={() => {
                        setImagesViewer([{ uri: imagePrincipale }]);
                        setImageIndex(0);
                        setImageVisible(true);
                      }}
                      style={{ width: 120, height: 150, marginRight: 10, borderRadius: 12, overflow: 'hidden', backgroundColor: '#000', elevation: 3 }}
                    >
                      <Image source={{ uri: imagePrincipale }} style={{ width: '100%', height: '100%', opacity: 0.9 }} />
                      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 6, backgroundColor: 'rgba(0,0,0,0.6)' }}>
                        <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: '#FFF', fontSize: 11, fontWeight: '800' }}>{item.prixAnnonce}</Text>
                        <Text numberOfLines={1} style={{ color: '#CBD5F5', fontSize: 10 }}>{item.villeAnnonce}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
            <Text style={[styles.propTitle, { marginTop: 20 }]}>Annonces récentes</Text>
          </View>
        ) : null}
        renderItem={({ item }) => {
          const isExpert = item.typeVendeur === 'Expert';
          const typeService = (item.typeTransaction || '').toLowerCase();
          const isService = typeService.includes('vente') || typeService.includes('location') || typeService.includes('coloc');

          if (item.typeVendeur === 'Expert') {
            const imageSafe = item.image?.startsWith('http') ? item.image : 'https://via.placeholder.com/150';
            return (
              <TouchableOpacity 
                style={{ marginHorizontal: 16, marginBottom: 15, padding: 14, borderRadius: 14, backgroundColor: '#FFF', elevation: 3, borderWidth: 1, borderColor: '#F1F5F9' }}
                activeOpacity={0.8}
                onPress={() => setAnnonceSelectionnee(item)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Image source={{ uri: imageSafe }} style={{ width: 55, height: 55, borderRadius: 28, backgroundColor: '#F1F5F9' }} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: '800', color: '#0a5d68' }}>{item.cabinet || "Cabinet Professionnel"}</Text>
                    <Text numberOfLines={1} style={{ fontSize: 11, color: '#e67e22', fontWeight: '700', marginTop: 2 }}>
                      {Array.isArray(item.typesExpert) ? item.typesExpert.join(' • ') : item.typesExpert}
                    </Text>
                  </View>
                  <View style={{ backgroundColor: '#E8F2F3', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                    <Text style={{ fontSize: 10, color: '#0a5d68', fontWeight: '700' }}>EXPERT</Text>
                  </View>
                </View>
                <View style={{ marginTop: 10, borderTopWidth: 0.5, borderTopColor: '#EEE', paddingTop: 6 }}>
                  <Text numberOfLines={1} style={{ fontSize: 11, color: '#64748b', fontWeight: '500' }}>📍 {item.villeAnnonce} • {item.quartier}</Text>
                  <Text numberOfLines={1} style={{ fontSize: 10, color: '#0a5d68', marginTop: 2, fontWeight: '600' }}>
                    🌍 {Array.isArray(item.paysSelectionnes) ? item.paysSelectionnes.join(', ') : item.paysSelectionnes}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }

          // ✅ CORRECTION : lecture depuis item.images (tableau Cloudinary)
          const images: string[] = Array.isArray(item.images) ? item.images : [];
          const imageUri = images.length > 0 ? images[0] : 'https://via.placeholder.com/150';

          const formatDateRelative = (dateString?: string): string => {
            if (!dateString) return '';
            let date: Date;
            if (!isNaN(Date.parse(dateString))) {
              date = new Date(dateString);
            } else {
              const moisFR: any = { janvier: 0, février: 1, mars: 2, avril: 3, mai: 4, juin: 5, juillet: 6, août: 7, septembre: 8, octobre: 9, novembre: 10, décembre: 11 };
              const parts = dateString.split(' ');
              const jour = parseInt(parts[0]);
              const mois = moisFR[parts[1]];
              const annee = parseInt(parts[2]);
              let heures = 0, minutes = 0;
              if (dateString.includes('à')) {
                const timePart = dateString.split('à')[1].trim();
                const [h, m] = timePart.split(':');
                heures = parseInt(h);
                minutes = parseInt(m);
              }
              date = new Date(annee, mois, jour, heures, minutes);
            }
            const now = new Date();
            const diffMs = now.getTime() - date.getTime();
            if (isNaN(diffMs)) return '';
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            if (diffDays === 0) return "Aujourd'hui";
            if (diffDays === 1) return "Hier";
            if (diffDays < 7) return `Il y a ${diffDays} jours`;
            if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} semaine(s)`;
            if (diffDays < 365) return `Il y a ${Math.floor(diffDays / 30)} mois`;
            return `Il y a ${Math.floor(diffDays / 365)} an(s)`;
          };

          return (
            <TouchableOpacity
              style={{ flex: 1, marginBottom: 15, marginHorizontal: 6, backgroundColor: '#FFF', borderRadius: 14, elevation: 4, overflow: 'hidden' }}
              activeOpacity={0.9}
              onPress={() => ouvrirAnnonceEtCompterVue(item)}
            >
              <View style={{ position: 'relative' }}>
                <Image source={{ uri: imageUri }} style={{ width: '100%', height: 140 }} />
                <View style={{ position: 'absolute', top: 8, left: 8, backgroundColor: item.roleVendeur === 'Propriétaire' ? '#27ae60' : '#2980b9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                  <Text style={{ color: '#FFF', fontSize: 10, fontWeight: '700' }}>{item.roleVendeur || 'Particulier'}</Text>
                </View>
                <TouchableOpacity
                  style={{ position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20, padding: 5 }}
                  onPress={() => toggleFavori(item.id)}
                >
                  <Text style={{ fontSize: 16 }}>{favoris.includes(item.id) ? '❤️' : '🤍'}</Text>
                </TouchableOpacity>
              </View>
              <View style={{ padding: 10 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: isService ? '#0a5d68' : '#64748b', marginBottom: 3 }}>
                  {item.typeBien?.split('|')[0]}
                </Text>
                <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '800', color: '#1A1C1E' }}>{item.titreAnnonce}</Text>
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#0a5d68', marginTop: 2 }}>{item.prixAnnonce}</Text>
                <Text numberOfLines={1} style={{ fontSize: 10, color: '#64748b', marginTop: 4 }}>📍 {item.villeAnnonce} • {item.quartierAnnonce}</Text>
                {item.datePublication && (
                  <Text style={{ fontSize: 10, color: '#94a3b8', marginTop: 4 }}>{formatDateRelative(item.datePublication)}</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
       ListEmptyComponent={
  <Text style={styles.emptyText}>
    {voirUniquementFavoris
      ? "Aucun favori."
      : "Aucune annonce trouvée."}
  </Text>
}


/>
{/* 👇 ICI ton hint scroll */}
{showScrollHint && (
 <TouchableOpacity
  onPress={() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }}
  style={{
    position: 'absolute',
    bottom: 90,
    alignSelf: 'center',
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5, // ombre Android
    shadowColor: '#000', // ombre iOS
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  }}
>
  <Text style={{ fontSize: 34, color: '#0a5d68' }}>
    ⌄
  </Text>
</TouchableOpacity>
)}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalFiltreVisible}
        onRequestClose={() => setModalFiltreVisible(false)}
      >
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.4)' }}>
          <View style={{ backgroundColor: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 20, height: '75%', shadowColor: '#0f172a', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.08, shadowRadius: 15, elevation: 25 }}>
            <View style={{ width: 45, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 15 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: '#0a5d68', letterSpacing: -0.3 }}>Filtres de recherche</Text>
              <TouchableOpacity activeOpacity={0.6} onPress={() => setModalFiltreVisible(false)} style={{ backgroundColor: '#FEE2E2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#EF4444' }}>Fermer ✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: '#64748B', marginBottom: 12, letterSpacing: 0.3 }}>💼 Propositions de service</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 15, marginBottom: 20 }}>
                {['Toutes', 'Location', 'Colocation', 'Vente'].map(t => {
                  const isActive = transactionFiltre === t;
                  return (
                    <TouchableOpacity 
                      key={t} activeOpacity={0.8} onPress={() => setTransactionFiltre(t)}
                      style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, marginRight: 10, backgroundColor: isActive ? '#0a5d68' : '#FFF', borderWidth: 1, borderColor: isActive ? '#0a5d68' : '#E2E8F0', elevation: isActive ? 2 : 0 }}
                    >
                      <Text style={{ fontSize: 13, fontWeight: isActive ? '700' : '500', color: isActive ? '#FFF' : '#475569' }}>{t}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={{ fontSize: 13, fontWeight: '600', color: '#64748B', marginBottom: 10, letterSpacing: 0.3 }}>🌍 Pays</Text>
              <TextInput
                style={{ backgroundColor: '#F8FAFC', padding: 12, borderRadius: 12, marginBottom: 12, fontSize: 14, borderWidth: 1, borderColor: '#E2E8F0', color: '#1A1C1E' }}
                placeholder="Chercher un pays..."
                placeholderTextColor="#94A3B8"
                value={recherchePays}
                onChangeText={setRecherchePays}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 15, marginBottom: 20 }}>
                {['Tous', "Cameroun 🇨🇲", "Gabon 🇬🇦", "Congo-Brazzaville 🇨🇬", "Tchad 🇹🇩", "Centrafrique 🇨🇫", "Guinée Équatoriale 🇬🇶", "Côte d'Ivoire 🇨🇮", "Sénégal 🇸🇳", "Mali 🇲🇱", "Bénin 🇧🇯", "Togo 🇹🇬", "Burkina Faso 🇧🇫"]
                  .filter(p => p.toLowerCase().trim().includes(recherchePays.toLowerCase().trim()) || p === 'Tous')
                  .map(p => {
                    const nomDuPaysSansEmoji = p === 'Tous' ? 'Tous' : p.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDC00-\uDFFF]/g, '').trim();
                    const isActive = paysFiltre === nomDuPaysSansEmoji;
                    return (
                      <TouchableOpacity 
                        key={p}
                        style={[styles.filterBtn, isActive && styles.filterBtnActive, { marginRight: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: isActive ? '#0a5d68' : '#FFF', borderWidth: 1, borderColor: isActive ? '#0a5d68' : '#E2E8F0' }]}
                        onPress={() => setPaysFiltre(nomDuPaysSansEmoji)}
                      >
                        <Text style={[styles.filterBtnText, isActive && styles.filterBtnTextActive, { fontSize: 13, fontWeight: isActive ? '700' : '500' }]}>{p}</Text>
                      </TouchableOpacity>
                    );
                  })}
              </ScrollView>

              <Text style={{ fontSize: 13, fontWeight: '600', color: '#64748B', marginTop: 5, marginBottom: 10, letterSpacing: 0.3 }}>📍 Ville</Text>
              <TextInput
                style={{ backgroundColor: '#F8FAFC', padding: 12, borderRadius: 12, marginBottom: 12, fontSize: 14, borderWidth: 1, borderColor: '#E2E8F0', color: '#1A1C1E' }}
                placeholder="Chercher une ville..."
                placeholderTextColor="#94A3B8"
                value={rechercheVille}
                onChangeText={setRechercheVille}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 15, marginBottom: 25 }}>
                {['Toutes', 'Douala', 'Yaoundé', 'Kribi', 'Bafoussam', 'Garoua']
                  .filter(v => v.toLowerCase().trim().includes(rechercheVille.toLowerCase().trim()) || v === 'Toutes')
                  .map((ville) => {
                    const isActive = villeFiltre === ville;
                    return (
                      <TouchableOpacity
                        key={ville} activeOpacity={0.8}
                        onPress={() => { setVilleFiltre(ville); setRechercheVille(''); }}
                        style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, marginRight: 8, backgroundColor: isActive ? '#0a5d68' : '#FFF', borderWidth: 1, borderColor: isActive ? '#0a5d68' : '#E2E8F0' }}
                      >
                        <Text style={{ color: isActive ? 'white' : '#475569', fontSize: 13, fontWeight: isActive ? '700' : '500' }}>{ville}</Text>
                      </TouchableOpacity>
                    );
                  })}
              </ScrollView>
<Text style={{
  fontSize: 13,
  fontWeight: '600',
  color: '#64748B',
  marginBottom: 10,
  letterSpacing: 0.3,
}}>
  🏠 Type de bien
</Text>

<View style={{
  backgroundColor: '#FFF',
  paddingVertical: 10,
  borderRadius: 12,
  marginBottom: Platform.OS === 'android' ? 80 : 30,
}}>
  <View style={{
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#0a5d68',
    paddingHorizontal: 10,
    paddingVertical: 4,
  }}>
    <MaterialIcons name="category" size={16} color="#0a5d68" />

    <TextInput
      style={{
        flex: 1,
        marginLeft: 6,
        fontSize: 13,
        color: '#1A1C1E',
        paddingVertical: 3,
      }}
      placeholder="Filtrer par type..."
      placeholderTextColor="#999"
      value={rechercheBien}
      onChangeText={setRechercheBien}
    />
  </View>

  {['Chambre', 'Studio', 'Appartement'].includes(filtreNature) && (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ marginTop: 10 }}
    >
      {['Tous', 'Vide', 'Meublée', 'Meublé', 'Hôtel'].map((e) => (
        <TouchableOpacity
          key={e}
          onPress={() => setFiltreEtat(e)}
          style={{
            paddingVertical: 5,
            paddingHorizontal: 12,
            borderRadius: 18,
            marginRight: 8,
            backgroundColor:
              filtreEtat === e ? '#e67e22' : '#F8FAFC',
            borderWidth: 1,
            borderColor:
              filtreEtat === e ? '#e67e22' : '#E2E8F0',
          }}
        >
          <Text style={{
            fontSize: 11,
            color: filtreEtat === e ? '#FFF' : '#475569',
            fontWeight: '700',
          }}>
            {e}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )}

  {filtreNature === 'Maison' && (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ marginTop: 10 }}
    >
      {['Tous', 'Simple', 'Villa', 'Duplex'].map((m) => (
        <TouchableOpacity
          key={m}
          onPress={() => setFiltreMaison(m)}
          style={{
            paddingVertical: 5,
            paddingHorizontal: 12,
            borderRadius: 18,
            marginRight: 8,
            backgroundColor:
              filtreMaison === m ? '#e67e22' : '#F8FAFC',
            borderWidth: 1,
            borderColor:
              filtreMaison === m ? '#e67e22' : '#E2E8F0',
          }}
        >
          <Text style={{
            fontSize: 11,
            fontWeight: '700',
            color: filtreMaison === m ? '#FFF' : '#475569',
          }}>
            {m}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )}

  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={{ marginTop: 10 }}
  >
    {[
      'Tous',
      'Chambre',
      'Studio',
      'Appartement',
      'Maison',
      'Immeuble',
      'Cité',
      'École',
      'Boutique',
      'Espace bureau',
      'Station service',
      'Conteneur',
      'Voiture',
      'Moto',
      'Tricycle',
      'Terrain',
    ]
      .filter(
        (n) =>
          n.toLowerCase()
            .trim()
            .includes(rechercheBien.toLowerCase().trim()) ||
          n === 'Tous'
      )
      .map((n) => (
        <TouchableOpacity
          key={n}
          onPress={() => {
            setFiltreNature(n);
            setFiltreEtat('Tous');
            setFiltreMaison('Tous');
          }}
          style={{
            paddingVertical: 6,
            paddingHorizontal: 14,
            borderRadius: 18,
            marginRight: 10,
            backgroundColor:
              filtreNature === n ? '#0a5d68' : '#F8FAFC',
            borderWidth: 1,
            borderColor:
              filtreNature === n ? '#0a5d68' : '#E2E8F0',
          }}
        >
          <Text style={{
            fontSize: 12,
            color:
              filtreNature === n ? '#FFF' : '#475569',
            fontWeight: '700',
          }}>
            {n}
          </Text>
        </TouchableOpacity>
      ))}
  </ScrollView>
</View>
              
            </ScrollView>

           
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB' },
  header: { padding: 15, backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#F0F0F0' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#0a5d68' },
  searchBar: { backgroundColor: '#FFF', padding: 14, borderRadius: 12, marginBottom: 10, fontSize: 14, borderWidth: 1, borderColor: '#E0E0E0', elevation: 2 },
  favFilterBtn: { backgroundColor: '#FFF', paddingVertical: 10, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#FF4757', alignItems: 'center' },
  favFilterBtnActive: { backgroundColor: '#FF4757' },
  favFilterText: { color: '#FF4757', fontWeight: 'bold', fontSize: 13 },
  favFilterTextActive: { color: '#FFF' },
  filterRow: { flexDirection: 'row' },
  filterBtn: { paddingHorizontal: 18, paddingVertical: 8, backgroundColor: '#F1F3F4', borderRadius: 25, marginRight: 8 },
  filterBtnActive: { backgroundColor: '#0a5d68' },
  filterBtnText: { color: '#5F6368', fontSize: 13, fontWeight: '600' },
  filterBtnTextActive: { color: '#FFF' },
  profileCard: { alignItems: 'center', marginBottom: 30, padding: 25, backgroundColor: '#FFF', borderRadius: 25, elevation: 3 },
  profileAvatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#F1F3F4', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  profileName: { fontSize: 22, fontWeight: '800', color: '#1A1C1E' },
  profileId: { fontSize: 13, color: '#70777F', marginTop: 5 },
  profileMenuBtn: { padding: 18, backgroundColor: '#FFF', borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#F0F0F0' },
  profileMenuText: { fontSize: 15, fontWeight: '700', color: '#1A1C1E' },
  propSection: { marginTop: 15, marginBottom: 5 },
  propTitle: { fontSize: 18, fontWeight: '800', color: '#1A1C1E', marginLeft: 15, marginBottom: 12 },
  propScroll: { paddingLeft: 15 },
  propCard: { width: 140, height: 180, marginRight: 12, borderRadius: 18, overflow: 'hidden', elevation: 5, backgroundColor: '#000' },
  propImg: { width: '100%', height: '100%', opacity: 0.85 },
  propOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 10, backgroundColor: 'rgba(0,0,0,0.5)' },
  propPrice: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  card: { marginHorizontal: 16, marginBottom: 20, borderRadius: 12, backgroundColor: '#FFF', shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3, overflow: 'hidden', width: width - 32 },
  cardImage: { width: '100%', height: 195, backgroundColor: '#F0F0F0' },
  cardContent: { padding: 14 },
  cardTag: { fontSize: 10, color: '#0a5d68', fontWeight: '800', textTransform: 'uppercase', marginBottom: 4 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#1A1C1E' },
  cardPrice: { fontSize: 16, color: '#0a5d68', fontWeight: '800', marginTop: 4 },
  cardLocation: { fontSize: 12, color: '#70777F', marginTop: 4 },
  backButtonDetail: { position: 'absolute', top: 40, left: 20, zIndex: 10, backgroundColor: 'rgba(0,0,0,0.5)', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  backButtonText: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  imageContainer: { height: 290, overflow: 'hidden' },
  mainImage: { width: '100%', height: '100%', borderBottomLeftRadius: 12, borderBottomRightRadius: 12, resizeMode: 'cover' },
  imageBadge: { position: 'absolute', bottom: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  imageBadgeText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  content: { padding: 20, backgroundColor: '#FFF', marginTop: 0 },
  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  typeTag: { backgroundColor: '#E0F2F1', color: '#0a5d68', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, fontSize: 11, fontWeight: '800' },
  titre: { fontSize: 24, fontWeight: '800', color: '#1A1C1E', marginTop: 15 },
  location: { color: '#70777F', fontSize: 15, marginTop: 5 },
  prix: { fontSize: 22, fontWeight: '900', color: '#0a5d68', marginTop: 10, marginBottom: 20 },
  specBox: { backgroundColor: '#F1F5F9', padding: 16, borderRadius: 15, marginBottom: 20, borderLeftWidth: 5, borderLeftColor: '#0a5d68' },
  specTitle: { fontSize: 12, fontWeight: 'bold', color: '#0a5d68', textTransform: 'uppercase' },
  specText: { fontSize: 15, color: '#334155', marginTop: 4 },
  videoSection: { marginVertical: 20 },
  videoPlayer: { width: '100%', height: 250, borderRadius: 20, backgroundColor: '#000' },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1A1C1E', marginBottom: 10 },
  description: { fontSize: 15, color: '#444', lineHeight: 24 },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 25 },
  whatsappBtn: { backgroundColor: '#25D366', paddingVertical: 18, borderRadius: 16, alignItems: 'center', elevation: 4 },
  whatsappBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#94A3B8' },
  favBadge: { position: 'absolute', top: 15, right: 15, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 20, padding: 8, elevation: 5 },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5, alignSelf: 'flex-end', marginBottom: 5 },
  roleText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
  expertCard: { marginHorizontal: 16, marginBottom: 15, padding: 15, borderRadius: 12, backgroundColor: '#FFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  expertAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#F1F3F4', justifyContent: 'center', alignItems: 'center' },
  centerSection: { marginTop: 30, paddingBottom: 40, alignItems: 'center', justifyContent: 'center', width: '100%' },
  actionBtn: { width: width * 0.85, padding: 15, borderRadius: 12, alignItems: 'center', marginBottom: 15, backgroundColor: '#0a5d68' },
  actionText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  signatureExpert: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', color: '#0a5d68', marginTop: 20, marginBottom: 40, width: '100%' },
  smallBtn: { flex: 0.48, paddingVertical: 10, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  smallBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' },
});