
import React, { useState } from 'react';
import { Video, ResizeMode } from 'expo-av';
import { WebView } from 'react-native-webview';
import * as Application from 'expo-application';
import { MaterialIcons } from '@expo/vector-icons';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  ScrollView, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform, 
  Alert,             // <-- Vérifie celui-ci
  ActivityIndicator ,
    Modal  // ✅ AJOUTE ICI // <-- Ajoute celui-ci
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location'; 
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';


// Ajoute ces imports après tes autres imports
// Import des fonctions Firebase
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

import {
  getFirestore,
  collection,
  addDoc
} from 'firebase/firestore';

import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL
} from 'firebase/storage';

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
export const storage = getStorage(app);


const translations: any = {
  FR: {
    titrePage: "Nouvelle Annonce Afrique 🌍",
   titrePrincipal: "Nouvelle annonce  🇨🇲",
    subAddMedia: "Ajouter photos (5) & Vidéo (1)",
    Essence: "Essence",
    Diesel: "Diesel",
    Hybride: "Hybride",
    Électrique: "Électrique",
    Manuelle: "Manuelle",
    Automatique: "Automatique",
    "20 Pieds": "20 Pieds",
    "40 Pieds": "40 Pieds",
    Heure: "Heure",
    Nuitée: "Nuitée",
    "24h": "24h",
    Mois: "Mois",
    Vide: "Vide",
    Meublé: "Meublé",
    Meublée: "Meublée",
    Hôtel: "Hôtel",
    Simple: "Simple",
    Villa: "Villa",
    Duplex: "Duplex",
    labelStanding: "Standing :",
    Classique: "Classique",
    Moderne: "Moderne",
    labelNaturee: "Nature du bien :",
    Chambre: "Chambre",
    Studio: "Studio",
    Appartement: "Appartement",
    Maison: "Maison",
    Immeuble: "Immeuble",
    École: "École",
    Cité: "Cité",
    Boutique: "Boutique",
    Conteneur: "Conteneur",
    Voiture: "Voiture",
    Moto: "Moto",
    Tricycle: "Tricycle",
    Terrain: "Terrain",
    labelLocation: "Location",
    labelColocation: "Colocation",
    labelVente: "Vente",
    labelNumeroTitreFoncier: "Numéro du titre foncier :",
    labelSuperficiee: "Superficie (m²) :",
    labelNombreSignataires: "Nombre de signataires :",
    labelRelief: "Relief du terrain :",
    labelStatutJuridique: "Statut juridique :",
    labelMoteur: "Type de moteur :",
    labelVitesse: "Boîte de vitesse :",
    labelAvance: "Avance",
    labelConditions: "Conditions (mois) :",
    labelFacturation: "Facturation par :",
    labelDetails: "Détails :",
    labelTransaction: "0. Type de transaction",
    statutVideo: "VIDÉO\n✅",
    labelPieds: "Nombre de pieds :",
    labelNature: "1. Nature du bien",
    labelInfos: "2. Infos & Prix",
    labelContact: "3. Contact & Pays",
    placeholderTitre: "Titre de l'annonce",
    placeholderPrix: "Prix (FCFA)",
    labelMarque: "Marque (ex: Toyota)",
    labelModele: "Modèle (ex: RAV4)",
   labelCaution: "Caution (mois)",
    labelVisite: "Frais de visite",
    labelTitreFoncier: "N° du titre (optionnel)",
    labelSuperficie: "Superficie totale (m²)",
    labelLoyer: "Loyer mensuel",
    labelVille: "Ville",
    labelQuartier: "Quartier",
    labelTitre : "Titre de l'annonce",
    labelPrix: "Prix (FCFA)",
    labelChercherPays: "🔍 Rechercher mon pays...",
    labelWhatsApp: "Numéro WhatsApp",
    labelDescription: "Description / Commodités...",
    placeholderVille: "Ville",
    placeholderQuartier: "Quartier",
    btnPublier: "Publier sur  i ",
    chargement: "Publication en cours..."
    
    
  },
  EN: {
    titrePage: "New Africa Ad 🌍",
   titrePrincipal: "New ad on i 🇨🇲",
    subAddMedia: "Add photos (5) & Video (1)",
    statutVideo: "VIDEO\n✅",
    Essence: "Petrol", // Ou "Gasoline" selon ta préférence
    Diesel: "Diesel",
    Hybride: "Hybrid",
    Électrique: "Electric",
    Manuelle: "Manual",
    Automatique: "Automatic",
    "20 Pieds": "20 Feet",
    "40 Pieds": "40 Feet",
    Heure: "Hour",
    Nuitée: "Overnight",
    "24h": "24h",
    Mois: "Month",
    Vide: "Empty",
    Meublé: "Furnished",
    Meublée: "Furnished",
    Hôtel: "Hotel",
    Simple: "Simple",
    Villa: "Villa",
    Duplex: "Duplex",
    Classique: "Classic",
    Moderne: "Modern",
    labelNaturee: "Property type:",
   labelStanding: "Standing level:",
    Chambre: "Room",
    Studio: "Studio",
    Appartement: "Apartment",
    Maison: "House",
    Immeuble: "Building",
    École: "School",
    Cité: "Residence",
    Boutique: "Shop",
    Conteneur: "Container",
    Voiture: "Car",
    Moto: "Motorbike",
    Tricycle: "Tricycle",
    Terrain: "Land",
    labelLocation: "Rent",
    labelColocation: "Shared",
    labelVente: "Sale",
    labelNumeroTitreFoncier: "Land title number:",
    labelSuperficiee: "Area (sqm) :",
    labelNombreSignataires: "Number of signatories:",
    labelRelief: "Land topography:",
    labelStatutJuridique: "Legal status:",
    labelMoteur: "Engine type:",
    labelVitesse: "Transmission:",
    labelAvance: "Advance",
    labelConditions: "Conditions (months):",
    labelFacturation: "Billing by:",
    labelDetails: "Details:",
    labelPieds: "Number of Feet:",
    labelTransaction: "0. Transaction Type",
    labelNature: "1. Property Type",
    labelInfos: "2. Info & Price",
    labelContact: "3. Contact & Country",
    placeholderTitre: "Ad Title",
    placeholderPrix: "Price (FCFA)",
    labelMarque: "Brand (ex: Toyota)",
    labelModele: "Model (ex: RAV4)",
   labelCaution: "Deposit (months)",
    labelVisite: "Viewing Fees",
    labelLoyer: "Monthly Rent",
    labelTitreFoncier: "Land Title N° (optional)",
    labelSuperficie: "Total Area (sqm)",
    labelVille: "City",
    labelQuartier: "Neighborhood",
    labelTitre : "Ad Title",
    labelPrix: "Price (FCFA)",
    labelChercherPays: "🔍 Search my country...",
    labelWhatsApp: "WhatsApp Number",
    labelDescription: "Free Description",
    placeholderVille: "City",
    placeholderQuartier: "Neighborhood",
    btnPublier: "Post on  i ",
    chargement: "Posting in progress..."
    
  }
};

const PAYS_AFRIQUE = [
  { nom: "Afrique du Sud", code: "ZA", indicatif: "27" }, { nom: "Algérie", code: "DZ", indicatif: "213" },
  { nom: "Angola", code: "AO", indicatif: "244" }, { nom: "Bénin", code: "BJ", indicatif: "229" },
  { nom: "Botswana", code: "BW", indicatif: "267" }, { nom: "Burkina Faso", code: "BF", indicatif: "226" },
  { nom: "Burundi", code: "BI", indicatif: "257" }, { nom: "Cameroun", code: "CM", indicatif: "237" },
  { nom: "Cap-Vert", code: "CV", indicatif: "238" }, { nom: "Comores", code: "KM", indicatif: "269" },
  { nom: "Congo-Brazzaville", code: "CG", indicatif: "242" }, { nom: "Congo-Kinshasa (RDC)", code: "CD", indicatif: "243" },
  { nom: "Côte d'Ivoire", code: "CI", indicatif: "225" }, { nom: "Djibouti", code: "DJ", indicatif: "253" },

].sort((a, b) => a.nom.localeCompare(b.nom));

export default function PosterPage() {
  const router = useRouter();
  const params = useLocalSearchParams(); // On récupère les paramètres envoyés

  // ICI : On définit la langue
  const langueActive = params.lang === 'EN' ? 'EN' : 'FR';
  const t = translations[langueActive];
  // ICI : On récupère le type de vendeur envoyé par choix-type.tsx
  const { typeVendeur } = useLocalSearchParams();
  const [reliefTerrain, setReliefTerrain] = useState('Plat');
const [nbSignataires, setNbSignataires] = useState('1');
const [numTitreFoncier, setNumTitreFoncier] = useState('');
  const [chargement, setChargement] = useState(false);
  const [modalDescVisible, setModalDescVisible] = useState(false);
  const [fraisVisite, setFraisVisite] = useState('');

const [carteVisible, setCarteVisible] = useState(false);
const [marqueurPosition, setMarqueurPosition] = useState({
  latitude: 3.8480,   // Yaoundé par défaut
  longitude: 11.5021
});


  
const supprimerImage = (index: number) => {
  const nouvellesImages = images.filter((_, i) => i !== index);
  setImages(nouvellesImages);
};

  const [images, setImages] = useState<string[]>([]);
  const [video, setVideo] = useState<string | null>(null); 
  const [titre, setTitre] = useState('');
  const [prix, setPrix] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('Chambre'); 
  const [typeTransaction, setTypeTransaction] = useState('Location');
  const [ville, setVille] = useState('');
  const [quartier, setQuartier] = useState('');
  

  
  const [paysSelectionne, setPaysSelectionne] = useState(PAYS_AFRIQUE.find(p => p.nom === "Cameroun") || PAYS_AFRIQUE[0]);
  const [telephoneSaisi, setTelephoneSaisi] = useState('');
  const [recherchePays, setRecherchePays] = useState('');

  const [sousTypeAppart, setSousTypeAppart] = useState('Vide');
  const [sousTypeStudio, setSousTypeStudio] = useState('Vide');
  const [sousTypeChambre, setSousTypeChambre] = useState('Simple');
  const [sousTypeMaison, setSousTypeMaison] = useState('Simple');
  const [standing, setStanding] = useState('Classique'); 
  const [uniteTemps, setUniteTemps] = useState('Nuitée');
  const [piedsConteneur, setPiedsConteneur] = useState('20 Pieds');
  const [avance, setAvance] = useState('');
  const [caution, setCaution] = useState('');
  const [statutTerrain, setStatutTerrain] = useState('Titré'); 
  const [morcelable, setMorcelable] = useState('Non morcelable');
  const [superficie, setSuperficie] = useState('');
  const [marque, setMarque] = useState('');
  const [modele, setModele] = useState('');
  const [immatriculation, setImmatriculation] = useState('Non immatriculée');
  const [transmission, setTransmission] = useState('Manuelle');
  const [carburant, setCarburant] = useState('Essence');
  const [sousTypeBureauBoutique, setSousTypeBureauBoutique] = useState('Moyenne surface');

const estImmoClassique = ['Chambre', 'Studio', 'Appartement', 'Maison', 'Immeuble', 'Cité', 'École', 'Boutique', 'Espace bureau', 'Conteneur'].includes(type);
  const estMeuble = (type === 'Appartement' && sousTypeAppart === 'Meublé') || 
                    (type === 'Studio' && sousTypeStudio === 'Meublé') || 
                    (type === 'Chambre' && (sousTypeChambre === 'Meublée' || sousTypeChambre === 'Hôtel'));

 // 1. On définit quand afficher le bloc Avance/Caution
const doitAfficherConditions = 
 (typeTransaction === 'Location' || typeTransaction === 'Colocation') && 
  ['Chambre', 'Studio', 'Appartement', 'Maison', 'Boutique', 'Espace bureau'].includes(type) &&
  !estMeuble; // On cache aussi si c'est meublé (souvent payé à la nuitée)

  // 1. On définit le suffixe (ce qui vient après le prix)
// --- LOGIQUE DU PRIX MISE À JOUR ---
let suffixePrix = "";

// 1. MEUBLÉ = priorité absolue
if (estMeuble) {
  suffixePrix = ` / ${uniteTemps}`;
}

// 2. VENTE
else if (typeTransaction === 'Vente') {
  if (type === 'Terrain' || type === 'Station service') {
    suffixePrix = " / m²";
  } else {
    suffixePrix = "";
  }
}

// 3. LOCATION / COLOCATION
else if (typeTransaction === 'Location' || typeTransaction === 'Colocation') {
  suffixePrix = " / mois";
}

// 4. fallback
else {
  suffixePrix = "";
}
// Calcul du total seulement si c'est une VENTE de terrain
const prixNumerique = parseFloat(prix.replace(/\s/g, '')) || 0;
const superficieNumerique = parseFloat(superficie.replace(/\s/g, '')) || 0;

const valeurTotalNum = (
  (type === 'Terrain' || type === 'Station service') &&
  typeTransaction === 'Vente'
)
  ? prixNumerique * superficieNumerique
  : 0;
  const choisirMedia = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All, 
      allowsMultipleSelection: true,
      selectionLimit: 6,
      quality: 1,
    });

    if (!result.canceled) {
      const selectedImages = result.assets.filter(a => a.type === 'image').map(a => a.uri);
      const selectedVideo = result.assets.find(a => a.type === 'video');
      setImages(selectedImages.slice(0, 5));
      if (selectedVideo) setVideo(selectedVideo.uri);
    }
  };

  

// Fonction pour choisir la vidéo dans la galerie
const choisirVideo = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Videos, // On ne prend que les vidéos
    allowsEditing: true,
    quality: 1,
  });

  if (!result.canceled && result.assets && result.assets.length > 0) {
    setVideo(result.assets[0].uri);
  }
};

// Fonction pour supprimer la vidéo sélectionnée
const supprimerVideo = () => {
  setVideo(null);
};

const uploaderFichierFirebase = async (
  uri: string,
  dossier: string
) => {
  const formData = new FormData();

  formData.append('file', {
    uri,
    type: dossier.includes('videos')
      ? 'video/mp4'
      : 'image/jpeg',
    name: `fichier-${Date.now()}`
  } as any);

  formData.append(
    'upload_preset',
    'immoapps_upload'
  );

  const response = await fetch(
    'https://api.cloudinary.com/v1_1/db5lbsyej/auto/upload',
    {
      method: 'POST',
      body: formData
    }
  );

  const data = await response.json();

  if (!data.secure_url) {
    console.log(data);
    throw new Error(
      'Erreur upload Cloudinary'
    );
  }

  console.log("URL Cloudinary :", data.secure_url);

  return data.secure_url;
};


  const envoyerAnnonce = async () => {


  // 1. Vérification des champs obligatoires
  if (!titre || !prix || (images.length === 0 && !video) || !telephoneSaisi) {
    Alert.alert("Champs manquants", "⚠️ Titre, prix, contact et au moins un média sont obligatoires.");
    return;
  }

  // 2. On lance le chargement (le cercle qui tourne)
  setChargement(true);

  try {
   // --- RÉCUPÉRATION DE L'ID PHYSIQUE (SYSTÈME LICENCE) ---
let idVendeurFinal = await AsyncStorage.getItem('mon_vendeur_id');

if (!idVendeurFinal) {
  let idUniquePhysique = "";
  if (Platform.OS === 'android') {
    const androidId = Application.getAndroidId();
    idUniquePhysique = androidId || "android-id-unknown";
  } else {
    const iosId = await Application.getIosIdForVendorAsync();
    idUniquePhysique = iosId || "ios-id-unknown";
  }
  
  // On crée le même format de matricule que chez l'expert
  idVendeurFinal = `LIC-${idUniquePhysique.toUpperCase()}`;
  await AsyncStorage.setItem('mon_vendeur_id', idVendeurFinal);
}
    // --- RÉCUPÉRATION DU GPS ---
    const latRecuperee = marqueurPosition.latitude.toString();
const lonRecuperee = marqueurPosition.longitude.toString();

    // --- PRÉPARATION DES DONNÉES ---
    const whatsappFinal = `${paysSelectionne.indicatif}${telephoneSaisi.replace(/\s+/g, '')}`;

   // --- DANS TA FONCTION envoyerAnnonce ---

let typeFinal = `[${typeTransaction.toUpperCase()}] ${type}`;
// Dans envoyerAnnonce
if (['Voiture', 'Moto', 'Tricycle'].includes(type)) {
  typeFinal = `[${typeTransaction.toUpperCase()}] ${type} ${marque} ${modele}`;
  typeFinal += ` (${transmission} - ${carburant})`;
}

if (estImmoClassique) {
  let detail = "";
 // MODIFIE PAR :
if (type === 'Chambre') detail = sousTypeChambre;
else if (type === 'Studio') detail = sousTypeStudio;
else if (type === 'Appartement') detail = sousTypeAppart;
else if (type === 'Maison') detail = sousTypeMaison;
else if (type === 'Boutique' || type === 'Espace bureau') detail = sousTypeBureauBoutique; // Prise en compte des deux
else if (type === 'Conteneur') detail = piedsConteneur;

  // ICI : On s'assure que le standing est bien ajouté au texte
  // On ne l'ajoute pas pour les conteneurs car ils n'ont pas de standing
  if (type !== 'Conteneur') {
    typeFinal += ` ${detail} (${standing})`; 
  } else {
    typeFinal += ` ${detail}`;
  }
} 
// ... la suite pour voiture et terrain
// --- DANS TA FONCTION envoyerAnnonce (PosterPage.tsx) ---

else if (type === 'Voiture') {
  // On construit une ligne propre : [VENTE] Voiture Toyota RAV4 (Automatique - Hybride)
  typeFinal = `[${typeTransaction.toUpperCase()}] ${type} ${marque} ${modele}`;
  
  // On ajoute les précisions techniques entre parenthèses
  typeFinal += ` (${transmission} - ${carburant})`;
} else if (type === 'Terrain' || type === 'Station service') {
  typeFinal = `[${typeTransaction.toUpperCase()}] ${type}`;
}

    let prixFinal = `${prix} FCFA${suffixePrix}`;
    if ((type === 'Terrain' || type === 'Station service') && valeurTotalNum > 0) {
        prixFinal = `${prix} FCFA/m² (Total: ${valeurTotalNum.toLocaleString()} FCFA)`;
    }

    // Upload des images
const imagesFirebase = [];

for (const imageUri of images) {
  const url = await uploaderFichierFirebase(
    imageUri,
    "annonces/images"
  );

  imagesFirebase.push(url);
}

// Upload de la vidéo
let videoFirebase = "";

if (video) {
  videoFirebase = await uploaderFichierFirebase(
    video,
    "annonces/videos"
  );
}

// 1. Création de l'annonce
const nouvelleAnnonce = {
  id: 'NEW-' + Date.now(),
  titre,
  prix: `${prix} FCFA${suffixePrix}`,
  typeTransaction,
  type,
  images: imagesFirebase,
  video: videoFirebase,
  ville,
  quartier,
  description,
  date: new Date().toISOString()
};

console.log("Envoi vers Firestore...");

await addDoc(collection(db, "annonces"), {
  vendeurId: idVendeurFinal,
  whatsappVendeur: whatsappFinal,

  titreAnnonce: titre,
  prixAnnonce: prixFinal,
  typeBien: typeFinal,
  typeTransaction: typeTransaction,
  descriptionAnnonce: description,

  villeAnnonce: ville,
  quartierAnnonce: quartier,
  paysAnnonce: paysSelectionne.nom,

  images: imagesFirebase,
  video: videoFirebase,

  latitude: latRecuperee,
  longitude: lonRecuperee,

  superficie,
  relief: reliefTerrain,
  statutTerrain,
  numTitreFoncier,
  nbSignataires,

  avance,
  caution,
  fraisVisite: fraisVisite || '0',

  roleVendeur: typeVendeur || 'Particulier',
  typeVendeur: typeVendeur || 'Particulier',

  // ✅ Date affichée à l'utilisateur
  datePublication: new Date().toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }),

  // ✅ Date cachée pour les filtres
  dateFiltre: new Date().toISOString(),

  dateCreation: new Date()
});

console.log("Annonce enregistrée dans Firestore");
// 2. Récupérer anciennes annonces
const anciennes = await AsyncStorage.getItem('annonces');
const liste = anciennes ? JSON.parse(anciennes) : [];

// 3. Ajouter nouvelle annonce en haut
liste.unshift(nouvelleAnnonce);

// 4. Sauvegarder
await AsyncStorage.setItem('annonces', JSON.stringify(liste));

    // --- ENVOI FINAL ---
    router.push({
      pathname: '/dashboard' as any, // Ajout du "as any" pour éviter l'erreur TS
      params: { 
  fraisVisite: fraisVisite || '0',
        imagePerso: JSON.stringify(images),
        videoPerso: video || '', 
        titreAnnonce: titre, 
         typeBien: typeFinal, 
        prixAnnonce: prixFinal,
        typeMaison: sousTypeMaison,
 typeTransaction: typeTransaction, // ✅ AJOUTE CETTE LIGNE
        // C'EST ICI QUE TU L'AJOUTES :
        roleVendeur: typeVendeur || 'Particulier',
        datePublication: new Date().toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        villeAnnonce: ville, 
        paysAnnonce: paysSelectionne.nom,
        quartierAnnonce: quartier, 
        superficie: superficie,
    relief: reliefTerrain,
    statutTerrain: statutTerrain,
    numTitreFoncier: numTitreFoncier,
    nbSignataires: nbSignataires,
       
        descriptionAnnonce: description,
        avance: avance || '0',  
        caution: caution || '0', 
        
        whatsappVendeur: whatsappFinal,
        vendeurId: idVendeurFinal,
        service: 'PUBLICATION',
        latitude: latRecuperee,
        longitude: lonRecuperee
      }
    });

  } catch (error) {
    // Si une erreur grave survient
    Alert.alert("Erreur", "Une erreur technique est survenue lors de la publication.");
    console.error(error);
  } finally {
    // QUOI QU'IL ARRIVE, on arrête le chargement à la fin
    setChargement(false);
  }
};
// On filtre seulement si recherchePays n'est pas vide, sinon on donne toute la liste
const paysFiltres = PAYS_AFRIQUE.filter(p => {
  const rechercheClean = recherchePays.trim().toLowerCase();
  return p.nom.toLowerCase().includes(rechercheClean);
});

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>
    <Text style={styles.mainTitle}>
  {langueActive === 'FR' ? "Nouvelle annonce  " : "New ad on "}
  <Text style={styles.logoI}></Text> 🇨🇲
</Text>
          <View style={styles.photoSection}>
            <TouchableOpacity style={styles.addPhotoBtn} onPress={choisirMedia}>
              <Text style={{fontSize: 30}}>📸 / 🎥</Text>
           <Text style={styles.addPhotoSub}>
  {t?.subAddMedia || "Ajouter photos (5) & Vidéo (1)"}
</Text>
            </TouchableOpacity>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previewList}>
            {images.map((uri, index) => (
  <View key={index} style={styles.previewItem}>
    
    <Image source={{ uri }} style={styles.imgPreview} />

    {/* ❌ bouton supprimer */}
    <TouchableOpacity
      onPress={() => supprimerImage(index)}
      style={styles.deleteIcon}
    >
      <Text style={{ color: '#FFF', fontSize: 12 }}>✕</Text>
    </TouchableOpacity>

  </View>
))}
              {video && (
                <View style={[styles.previewItem, {borderWidth: 2, borderColor: '#27ae60', borderRadius: 8}]}>
                   <View style={[styles.imgPreview, {backgroundColor: '#000', justifyContent: 'center', alignItems: 'center'}]}>
                    <Text style={{ color: '#FFF', fontSize: 10, textAlign: 'center' }}>
  {t?.statutVideo || "VIDÉO\n✅"}
</Text>
                   </View>
                </View>
              )}
            </ScrollView>
          </View>

          <View style={styles.form}>
    <Text style={styles.label}>{t?.labelTransaction || "Transaction"}</Text>

<View style={styles.rowWrap}>
  {[
    { id: 'Location', label: t?.labelLocation || "Location" },
    { id: 'Colocation', label: t?.labelColocation || "Colocation" },
    { id: 'Vente', label: t?.labelVente || "Vente" }
  ].map((item) => (
    <TouchableOpacity 
      key={item.id} 
      style={[
        styles.chip, 
        typeTransaction === item.id && styles.chipActive // Utilise maintenant ton vert signature
      ]} 
      onPress={() => setTypeTransaction(item.id)}
    >
      <Text style={[
        styles.chipText, 
        typeTransaction === item.id && styles.chipTextActive // Texte en blanc
      ]}>
        {item.label}
      </Text>
    </TouchableOpacity>
  ))}
</View>

          <Text style={styles.label}>{t?.labelNature || "Nature du bien :"}</Text>

<View style={styles.gridContainer}>
  {[
  'Chambre',
  'Studio',
  'Appartement',
  'Maison',
  'Immeuble',
  'École',
  'Cité',
  'Boutique',
  'Espace bureau',
  'Station service',
  'Conteneur',
  'Voiture',
  'Moto',
  'Tricycle',
  'Terrain'
].map((item) => (
    <TouchableOpacity 
      key={item} 
      style={[
        styles.gridChip, 
        type === item && styles.chipActive
      ]} 
      onPress={() => setType(item)}
    >
      <Text 
        numberOfLines={1} 
        style={[styles.gridChipText, type === item && styles.chipTextActive]}
      >
        {t?.[item] || item}
      </Text>
    </TouchableOpacity>
  ))}
</View>
{estImmoClassique && (
  <View style={styles.standingContainer}>
    
    {/* --- 1. SI C'EST UN CONTENEUR : ON MONTRE UNIQUEMENT LES PIEDS --- */}
    {type === 'Conteneur' && (
      <View style={{ marginBottom: 15 }}>
       <Text style={styles.labelSousType}>
  {t?.labelPieds || "Nombre de pieds :"}
</Text>
      <View style={styles.rowWrap}>
  {['20 Pieds', '40 Pieds'].map((p) => (
    <TouchableOpacity 
      key={p} 
      style={[styles.subChip, piedsConteneur === p && styles.subChipActive]} 
      onPress={() => setPiedsConteneur(p)}
    >
      <Text style={[styles.subChipText, piedsConteneur === p && {color: '#FFF'}]}>
        {t?.[p] || p}
      </Text>
    </TouchableOpacity>
  ))}
</View>
      </View>
    )}

    {/* --- 2. SI CE N'EST PAS UN CONTENEUR : ON MONTRE LE STANDING (CLASSIQUE/MODERNE) --- */}
    {type !== 'Conteneur' && (
      <View style={{ marginBottom: 15 }}>
        <Text style={styles.labelStanding}>
  {t?.labelStanding || "Standing :"}
</Text>
     <View style={{
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'space-between'
}}>
 {['Classique', 'Moderne', 'Semi-moderne', 'Haut-standing'].map((s) => (
    <TouchableOpacity 
      key={s} 
     style={[
  styles.standingBtn,
  {
    width: '48%',
    marginBottom: 10
  },
  standing === s && styles.standingBtnActive
]}
      onPress={() => setStanding(s)}
    >
      <Text style={standing === s ? {color:'#FFF'} : {color:'#D4AF37'}}>
        {t?.[s] || s}
      </Text>
    </TouchableOpacity>
  ))}
</View>
      </View>
    )}

    {/* --- 3. DÉTAILS (Communs ou spécifiques) --- */}
    {/* On ne montre le titre "Détails" que si ce n'est pas un conteneur (puisqu'on a déjà choisi les pieds plus haut) */}
    {type !== 'Conteneur' && (
  <Text style={styles.labelSousType}>
    {t?.labelDetails || "Détails :"}
  </Text>
)}
    
    <View style={styles.rowWrap}>
  {type === 'Chambre' && ['Vide', 'Meublée', 'Hôtel'].map((st) => (
    <TouchableOpacity key={st} style={[styles.subChip, sousTypeChambre === st && styles.subChipActive]} onPress={() => setSousTypeChambre(st)}>
      <Text style={[styles.subChipText, sousTypeChambre === st && {color: '#FFF'}]}>
        {t?.[st] || st}
      </Text>
    </TouchableOpacity>
  ))}

  {type === 'Studio' && ['Vide', 'Meublé'].map((st) => (
    <TouchableOpacity key={st} style={[styles.subChip, sousTypeStudio === st && styles.subChipActive]} onPress={() => setSousTypeStudio(st)}>
      <Text style={[styles.subChipText, sousTypeStudio === st && {color: '#FFF'}]}>
        {t?.[st] || st}
      </Text>
    </TouchableOpacity>
  ))}

  {type === 'Appartement' && ['Vide', 'Meublé'].map((st) => (
    <TouchableOpacity key={st} style={[styles.subChip, sousTypeAppart === st && styles.subChipActive]} onPress={() => setSousTypeAppart(st)}>
      <Text style={[styles.subChipText, sousTypeAppart === st && {color: '#FFF'}]}>
        {t?.[st] || st}
      </Text>
    </TouchableOpacity>
  ))}

  {type === 'Maison' && ['Simple', 'Villa', 'Duplex'].map((st) => (
    <TouchableOpacity key={st} style={[styles.subChip, sousTypeMaison === st && styles.subChipActive]} onPress={() => setSousTypeMaison(st)}>
      <Text style={[styles.subChipText, sousTypeMaison === st && {color: '#FFF'}]}>
        {t?.[st] || st}
      </Text>
    </TouchableOpacity>
  ))}

{/* ➡️ INSÈRE CE BLOC JUSTE ICI POUR DESSINER LES BOUTONS : */}
                  {['Boutique', 'Espace bureau'].includes(type) && ['Petite surface', 'Moyenne surface', 'Grande surface'].map((st) => (
                    <TouchableOpacity key={st} style={[styles.subChip, sousTypeBureauBoutique === st && styles.subChipActive]} onPress={() => setSousTypeBureauBoutique(st)}>
                      <Text style={[styles.subChipText, sousTypeBureauBoutique === st && {color: '#FFF'}]}>{st}</Text>
                    </TouchableOpacity>
                  ))}

</View>

    {/* ... la suite de ton code (estMeuble, doitAfficherConditions) ... */}

                {estMeuble && (
                  <View style={{marginTop: 15}}>
                   <Text style={styles.labelSousType}>
  {t?.labelFacturation || "Facturation par :"}
</Text>
                  <View style={styles.rowWrap}>
  {['Heure', 'Nuitée', '24h', 'Mois'].map((u) => (
    <TouchableOpacity 
      key={u} 
      style={[styles.subChip, uniteTemps === u && styles.subChipActive]} 
      onPress={() => setUniteTemps(u)}
    >
      <Text style={[styles.subChipText, uniteTemps === u && {color: '#FFF'}]}>
        {t?.[u] || u}
      </Text>
    </TouchableOpacity>
  ))}
</View>
                  </View>
                )}

                {doitAfficherConditions && (
                  <View style={{marginTop: 15, borderTopWidth: 0.5, borderTopColor: '#EEE', paddingTop: 10}}>
                   <Text style={styles.labelSousType}>
  {t?.labelConditions || "Conditions (mois) :"}
</Text>
                    <View style={styles.extraFieldsRow}>
                    <TextInput 
  style={[styles.input, { flex: 1, marginRight: 10, height: 40 }]} 
  placeholder={t?.labelAvance || "Avance"} 
  keyboardType="numeric" 
  value={avance} 
  onChangeText={setAvance} 
/>
                   <TextInput 
  style={[styles.input, { flex: 1, height: 40 }]} 
 placeholder={t?.labelCaution || "Caution (mois)"} // Sécurité : si t.labelCaution est vide, il met "Caution" par défaut
  keyboardType="numeric" 
  value={caution} 
  onChangeText={setCaution} 
/>
                    </View>
                  </View>
                )}
              
              </View>
            )}
            

           {/* Cherche cette ligne et remplace-la */}
{(type === 'Voiture' || type === 'Moto' || type === 'Tricycle') && (
  <View style={styles.carContainer}>
    <TextInput 
  style={styles.input} 
  placeholder={t.labelMarque || "Marque (ex: Toyota)"} 
  value={marque} 
  onChangeText={setMarque} 
/>
    <TextInput 
  style={[styles.input, { marginTop: 10 }]} 
  placeholder={t?.labelModele || "Modèle (ex: RAV4)"} // Le ?. évite que l'app plante si t est vide
  value={modele} 
  onChangeText={setModele} 
/>
    {/* Boîte de vitesse */}
   <Text style={[styles.labelSousType, {marginTop: 15}]}>
  {t?.labelVitesse || "Boîte de vitesse :"}
</Text>
    <View style={styles.rowWrap}>
  {['Manuelle', 'Automatique'].map((t_key) => (
    <TouchableOpacity 
      key={t_key} 
      style={[styles.subChip, transmission === t_key && {backgroundColor: '#0d47a1'}]} 
      onPress={() => setTransmission(t_key)}
    >
      <Text style={{color: transmission === t_key ? '#FFF' : '#000', fontSize: 11}}>
        {t?.[t_key] || t_key}
      </Text>
    </TouchableOpacity>
  ))}
</View>

    {/* Type de moteur / Carburant */}
   <Text style={[styles.labelSousType, {marginTop: 15}]}>
  {t?.labelMoteur || "Type de moteur :"}
</Text>
   <View style={styles.rowWrap}>
  {['Essence', 'Diesel', 'Hybride', 'Électrique'].map((c_key) => (
    <TouchableOpacity 
      key={c_key} 
      style={[styles.subChip, carburant === c_key && {backgroundColor: '#e67e22'}]} 
      onPress={() => setCarburant(c_key)}
    >
      <Text style={{color: carburant === c_key ? '#FFF' : '#000', fontSize: 11}}>
        {t?.[c_key] || c_key}
      </Text>
    </TouchableOpacity>
  ))}
</View>
  </View>
)}

          {(type === 'Terrain' || type === 'Station service') && (
  <View style={[styles.standingContainer, { borderColor: '#27ae60' }]}>
    
    {/* 1. Statut Juridique */}
   <Text style={styles.labelSousType}>
  {t?.labelStatutJuridique || "Statut juridique :"}
</Text>
    <View style={styles.rowWrap}>
     {['Titré', 'Non titré', 'Titré et Lotis'].map((s) => (
        <TouchableOpacity 
          key={s} 
          style={[styles.subChip, statutTerrain === s && styles.subChipActive]} 
          onPress={() => setStatutTerrain(s)}
        >
          <Text style={[styles.subChipText, statutTerrain === s && {color: '#FFF'}]}>{s}</Text>
        </TouchableOpacity>
      ))}
    </View>

    {/* 2. Relief du sol */}
   <Text style={styles.labelSousType}>
  {t?.labelRelief || "Relief du terrain :"}
</Text>
    <View style={styles.rowWrap}>
      {['Plat', 'En pente', 'Chute'].map((r) => (
        <TouchableOpacity 
          key={r} 
          style={[styles.subChip, reliefTerrain === r && styles.subChipActive]} 
          onPress={() => setReliefTerrain(r)}
        >
          <Text style={[styles.subChipText, reliefTerrain === r && {color: '#FFF'}]}>{r}</Text>
        </TouchableOpacity>
      ))}
    </View>

    {/* 3. Signataires et Titre Foncier */}
    <View style={{ marginTop: 15 }}>
    <Text style={styles.labelSousType}>
  {t?.labelNombreSignataires || "Nombre de signataires :"}
</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Ex: 1 ou 4 (si héritage)" 
        keyboardType="numeric" 
        value={nbSignataires} 
        onChangeText={setNbSignataires} 
      />
      
      {statutTerrain === 'Titré' && (
        <>
         <Text style={[styles.labelSousType, {marginTop: 10}]}>
  {t?.labelNumeroTitreFoncier || "Numéro du titre foncier :"}
</Text>
          <TextInput 
  style={styles.input} 
  placeholder={t?.labelTitreFoncier || "N° du titre (optionnel)"} 
  value={numTitreFoncier} 
  onChangeText={setNumTitreFoncier} 
/>
        </>
      )}
      
    <Text style={[styles.labelSousType, {marginTop: 10}]}>
  {t?.labelSuperficie || "Superficie (m²) :"}
</Text>
     <TextInput 
  style={styles.input} 
  placeholder={t?.labelSuperficie || "Superficie totale"} 
  keyboardType="numeric" 
  value={superficie} 
  onChangeText={setSuperficie} 
/>
    </View>
  </View>
)}

          <Text style={styles.label}>{t.labelInfos}</Text>
           <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15 }}>
  <View style={{ flex: 1 }}>
    <TextInput 
  style={styles.input} 
  placeholder={t?.labelVille || "Ville"} 
  value={ville} 
  onChangeText={setVille} 
/>
  </View>
  <View style={{ flex: 1 }}>
    <TextInput 
      style={styles.input} 
      placeholder={t?.labelQuartier || "Quartier"} 
      value={quartier} 
      onChangeText={setQuartier} 
    />
  </View>
</View>
           <TextInput style={[styles.input, {marginTop: 10}]} placeholder={t?.labelTitre || "Titre de l'annonce"} value={titre} onChangeText={setTitre} />

<TextInput 
  style={[styles.input, { marginTop: 10 }]} 
  placeholder={
    ['Terrain', 'Station service'].includes(type) 
      ? "Prix du m² (FCFA)" 
      : (t?.labelPrix || "Prix (FCFA)")
  } 
  keyboardType="numeric" 
  value={prix} 
  
  // 🔒 SÉCURITÉ : Bloque les suggestions de numéros de téléphone et l'autofill
  autoComplete="off"
  textContentType="none"
  importantForAutofill="no"
  
  onChangeText={(text) => {
    const chiffres = text.replace(/\D/g, '');
    const formatte = chiffres.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    setPrix(formatte);
  }} 
/>

<TextInput
  style={[styles.input, { marginTop: 10 }]}
  placeholder="Frais de visite / dossier (FCFA) - optionnel"
  keyboardType="numeric"
  value={fraisVisite}
  onChangeText={(text) => {
    const chiffres = text.replace(/\D/g, '');
    const formatte = chiffres.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    setFraisVisite(formatte);
  }}
/>



            <Text style={styles.label}>{t.labelContact}</Text>
           <TextInput 
  style={styles.searchBar} 
  placeholder={t?.labelChercherPays || "🔍 Rechercher mon pays..."} 
  value={recherchePays} 
  onChangeText={setRecherchePays} 
/>

            <View style={{ height: 45, marginBottom: 15 }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {paysFiltres.map((p) => (
                  <TouchableOpacity 
                    key={p.code} 
                    style={[styles.paysBtn, paysSelectionne.code === p.code && styles.paysBtnActive]}
                    onPress={() => setPaysSelectionne(p)}
                  >
                    <Text style={[styles.paysBtnText, paysSelectionne.code === p.code && {color: '#FFF'}]}>{p.nom} (+{p.indicatif})</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.phoneInputRow}>
              <View style={styles.indicatifBox}><Text style={styles.indicatifText}>+{paysSelectionne.indicatif}</Text></View>
          <TextInput 
  style={[styles.input, { flex: 1 }]} 
  placeholder={t?.labelWhatsApp || "Numéro WhatsApp"} 
  keyboardType="phone-pad" 
  value={telephoneSaisi || ''} 
  onChangeText={(text) => setTelephoneSaisi(text)}
  autoComplete="off"
  importantForAutofill="no"
/>
           </View>

{/* BOUTON OUVRIR DESCRIPTION */}
<TouchableOpacity
  style={{
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#0a5d68',
    borderRadius: 10,
    padding: 14,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  }}
  onPress={() => setModalDescVisible(true)}
>
  <Text style={{
    color: description ? '#1A1C1E' : '#999',
    fontSize: 13,
    flex: 1
  }} numberOfLines={2}>
    {description || "Description / Commodités..."}
  </Text>
  <MaterialIcons name="edit" size={20} color="#0a5d68" />
</TouchableOpacity>

{/* MODAL DESCRIPTION */}
<Modal
  visible={modalDescVisible}
  animationType="slide"
  transparent={true}
  onRequestClose={() => setModalDescVisible(false)}
>
  <View style={{
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end'
  }}>
    <View style={{
      backgroundColor: '#FFF',
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      height: '75%'
    }}>

      {/* HEADER MODAL */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15
      }}>
        <Text style={{
          fontSize: 17,
          fontWeight: '800',
          color: '#0a5d68'
        }}>
          📋 Description / Commodités
        </Text>
        <TouchableOpacity onPress={() => setModalDescVisible(false)}>
          <Text style={{ fontSize: 16, color: '#FF4757', fontWeight: 'bold' }}>Fermer ✕</Text>
        </TouchableOpacity>
      </View>

      {/* CHAMP TEXTE GRAND */}
      <TextInput
        style={{
          flex: 1,
          borderWidth: 1,
          borderColor: '#E2E8F0',
          borderRadius: 12,
          padding: 14,
          fontSize: 14,
          color: '#1A1C1E',
          textAlignVertical: 'top',
          backgroundColor: '#F8FAFC',
          lineHeight: 22
        }}
        placeholder="Décrivez le bien, les commodités, l'environnement..."
        placeholderTextColor="#94A3B8"
        multiline
        value={description}
        onChangeText={setDescription}
        autoFocus
      />

      {/* BOUTON VALIDER */}
      <TouchableOpacity
        style={{
          backgroundColor: '#0a5d68',
          padding: 15,
          borderRadius: 12,
          alignItems: 'center',
          marginTop: 15
        }}
        onPress={() => setModalDescVisible(false)}
      >
        <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>
          ✅ Valider
        </Text>
      </TouchableOpacity>

    </View>
  </View>
</Modal>

</View>

{/* BOUTON OUVRIR CARTE */}
<TouchableOpacity
  style={{
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#0a5d68',
    borderRadius: 10,
    padding: 14,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  }}
  onPress={() => setCarteVisible(true)}
>
  <Text style={{ color: '#0a5d68', fontWeight: '700', fontSize: 13 }}>
    📍 Placer le bien sur la carte
  </Text>
  <MaterialIcons name="map" size={20} color="#0a5d68" />
</TouchableOpacity>

{/* COORDONNÉES CONFIRMÉES */}
{marqueurPosition && (
  <Text style={{
    fontSize: 11,
    color: '#27ae60',
    marginTop: 6,
    marginLeft: 4,
    fontWeight: '600'
  }}>
    ✅ Position : {marqueurPosition.latitude.toFixed(4)}, {marqueurPosition.longitude.toFixed(4)}
  </Text>
)}

<Modal
  visible={carteVisible}
  animationType="slide"
  onRequestClose={() => setCarteVisible(false)}
>
  <SafeAreaView style={{ flex: 1 }}>

    {/* HEADER */}
    <View style={{
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 15,
      backgroundColor: '#0a5d68'
    }}>
      <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>
        📍 Placer votre bien
      </Text>
      <TouchableOpacity onPress={() => setCarteVisible(false)}>
        <Text style={{ color: '#FFF', fontSize: 14, fontWeight: 'bold' }}>Fermer ✕</Text>
      </TouchableOpacity>
    </View>

    {/* INSTRUCTION */}
    <View style={{ backgroundColor: '#E8F2F3', padding: 10, alignItems: 'center' }}>
      <Text style={{ color: '#0a5d68', fontSize: 12, fontWeight: '600' }}>
        👆 Appuyez sur la carte pour placer votre bien
      </Text>
    </View>

    {/* CARTE OPENSTREETMAP */}
    <WebView
      style={{ flex: 1 }}
      originWhitelist={['*']}
      onMessage={(event) => {
        const data = JSON.parse(event.nativeEvent.data);
        setMarqueurPosition({ latitude: data.lat, longitude: data.lng });
      }}
      source={{ html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
          <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
          <style>
            body { margin: 0; padding: 0; }
            #map { width: 100vw; height: 100vh; }
          </style>
        </head>
        <body>
          <div id="map"></div>
          <script>
            var lat = ${marqueurPosition.latitude};
            var lng = ${marqueurPosition.longitude};

            var map = L.map('map').setView([lat, lng], 15);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '© OpenStreetMap'
            }).addTo(map);

            var marker = L.marker([lat, lng], { draggable: true }).addTo(map);

            // Clic sur la carte = déplace le marqueur
            map.on('click', function(e) {
              marker.setLatLng(e.latlng);
              window.ReactNativeWebView.postMessage(
                JSON.stringify({ lat: e.latlng.lat, lng: e.latlng.lng })
              );
            });

            // Drag du marqueur
            marker.on('dragend', function(e) {
              var pos = e.target.getLatLng();
              window.ReactNativeWebView.postMessage(
                JSON.stringify({ lat: pos.lat, lng: pos.lng })
              );
            });
          </script>
        </body>
        </html>
      `}}
    />

    {/* BOUTON CONFIRMER */}
    <TouchableOpacity
      style={{
        backgroundColor: '#0a5d68',
        padding: 18,
        alignItems: 'center'
      }}
      onPress={() => {
        setCarteVisible(false);
        Alert.alert(
          "✅ Position enregistrée !",
          `Lat: ${marqueurPosition.latitude.toFixed(4)}\nLon: ${marqueurPosition.longitude.toFixed(4)}`
        );
      }}
    >
      <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>
        ✅ Confirmer cette position
      </Text>
    </TouchableOpacity>

  </SafeAreaView>
</Modal>



         <TouchableOpacity 
  style={[
    styles.submitBtn, 
    chargement && { backgroundColor: '#95a5a6' } // Devient gris pendant le chargement
  ]} 
  onPress={envoyerAnnonce}
  disabled={chargement} // Empêche de cliquer plusieurs fois
>
  {chargement ? (
    // Si ça charge, on montre le cercle qui tourne
    <ActivityIndicator size="small" color="#FFF" />
  ) : (
    // Sinon, on montre le texte normal
   <Text style={styles.submitBtnText}>
  {chargement ? (langueActive === 'EN' ? "Posting..." : "Publication...") : t.btnPublier}
</Text>
  )}
</TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  scroll: { padding: 20 },

mainTitle: { 
    fontSize: 20,            // Taille légèrement augmentée
    fontWeight: '800',       // Très gras pour l'aspect Premium
    color: '#0a5d68',        // Ton Vert Signature pour tout le texte
    textAlign: 'center', 
    marginBottom: 5,
    letterSpacing: 0.7,      // Espacement "Luxe" plus marqué
    textTransform: 'uppercase', // Passage en majuscules pour un look plus "Institutionnel"
   
  },
  logoI: {
    fontSize: 32,             // Le "i" reste le roi du titre
    fontWeight: '900', 
    color: '#0a5d68',         // Même couleur exacte
    fontStyle: 'italic', 
    textTransform: 'lowercase', // Le "i" reste en minuscule pour garder son point
    fontFamily: Platform.OS === 'ios' ? 'Times New Roman' : 'serif', 
  },
  photoSection: { marginBottom: 10 },
  addPhotoBtn: { width: '100%', height: 100, backgroundColor: '#E9ECEF', borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed', borderWidth: 1 },
  addPhotoSub: { 
    fontSize: 12, 
    color: '#0a5d68', 
    marginTop: 8, 
    fontWeight: '700',      // Plus gras
    letterSpacing: 0.5,
    textTransform: 'uppercase' // Pour rappeler le style du titre
  },
  gridContainer: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'space-between', // Aligne les colonnes à gauche et à droite
  marginTop: 10,
},
gridChip: {
  width: '31%',                // 3 colonnes parfaites (31% x 3 = 93% + marges)
  backgroundColor: '#E9ECEF',
  paddingVertical: 12,
  borderRadius: 10,
  alignItems: 'center',
  marginBottom: 10,            // Espace entre les lignes
  borderWidth: 1,
  borderColor: '#DEE2E6',
  // Petit effet d'ombre pour le relief
  elevation: 2,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
},
gridChipText: {
  fontSize: 11,                // Taille adaptée pour que "Appartement" tienne
  fontWeight: '700',
  color: '#495057',
  textAlign: 'center',
},
// Tes styles actifs (ne pas changer)
chipActive: { 
  backgroundColor: '#0a5d68', 
  borderColor: '#0a5d68' 
},
chipTextActive: { 
  color: '#FFF' 
},
  previewList: { marginTop: 10 },
  previewItem: { marginRight: 10 },
  imgPreview: { width: 80, height: 80, borderRadius: 8 },
  form: { marginTop: 5 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#2c3e50', marginTop: 15, marginBottom: 10 },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CED4DA', borderRadius: 8, padding: 12 },
  row: { flexDirection: 'row' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  extraFieldsRow: { flexDirection: 'row' },
  standingContainer: { backgroundColor: '#FFF', padding: 12, borderRadius: 10, marginTop: 10, borderWidth: 1, borderColor: '#D4AF37' },
  labelStanding: { fontSize: 12, fontWeight: 'bold', color: '#D4AF37' },
  standingBtn: { 
  width: '48%',
  padding: 8,
  alignItems: 'center',
  borderRadius: 5,
  borderWidth: 1,
  borderColor: '#D4AF37',
  marginBottom: 10
},

  standingBtnActive: { backgroundColor: '#D4AF37' },
  labelSousType: { fontSize: 11, fontWeight: 'bold', marginBottom: 5, marginTop: 10 },
  subChip: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 15, backgroundColor: '#dfe4ea' },
  subChipActive: { backgroundColor: '#0a5d68' },
  subChipText: { fontSize: 10 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 15, backgroundColor: '#E9ECEF' },

  chipText: { fontSize: 11 },
  
  submitBtn: { backgroundColor: '#D4AF37', padding: 18, borderRadius: 10, marginTop: 30, alignItems: 'center', marginBottom: 40 },
  submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  carContainer: { backgroundColor: '#e3f2fd', padding: 10, borderRadius: 10, marginTop: 10, borderWidth: 1, borderColor: '#0d47a1' },
  searchBar: { backgroundColor: '#FFF', padding: 8, borderRadius: 8, borderWidth: 1, borderColor: '#0a5d68', marginBottom: 10, fontSize: 12 },
  paysBtn: { paddingHorizontal: 15, height: 35, backgroundColor: '#EEE', borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: '#DDD', justifyContent: 'center' },
  paysBtnActive: { backgroundColor: '#0a5d68', borderColor: '#0a5d68' },
  paysBtnText: { fontSize: 11, color: '#333', fontWeight: 'bold' },
  phoneInputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  indicatifBox: { backgroundColor: '#F1F3F4', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CED4DA', minWidth: 65, alignItems: 'center' },
  indicatifText: { fontWeight: 'bold', color: '#0a5d68' },
  deleteIcon: {
  position: 'absolute',
  top: 5,
  right: 5,
  backgroundColor: 'rgba(0,0,0,0.6)',
  width: 20,
  height: 20,
  borderRadius: 10,
  alignItems: 'center',
  justifyContent: 'center',
},

section: {
  marginTop: 20,
  marginBottom: 10,
},
  
});

