import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  ScrollView, 
  SafeAreaView,
 Alert,
ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { initializeApp } from 'firebase/app';

import {
  collection,
  addDoc,
  getFirestore
} from 'firebase/firestore';


const translations = {
  FR: {
    title: "PASSER VOTRE COMMANDE",
    resume: "OBLIGATOIRE",
    product: " Frais de visite / Frais de dossier",
    name: "Nom ou prénom du client",
    phone: "Numéro de téléphone",
    notes: "Précisions (Optionnel)",
    confirm: "Confirmer la commande",
    back: "Modifier ma recherche",
    alertError: "Veuillez remplir votre nom et votre numéro.",
    alertSuccess: "Votre commande a été transmise !"
  },
  EN: {
    title: "Place Order",
    resume: "Offer Summary",
    product: "Guided visit / File fees",
    name: "Full name",
    phone: "Phone number",
    notes: "Notes (Optional)",
    confirm: "Confirm order",
    back: "Modify my search",
    alertError: "Please enter your name and phone number.",
    alertSuccess: "Your order has been sent!"
  }
};

export default function PasserCommande() {
  const router = useRouter();
  const params = useLocalSearchParams();

 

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
const [chargement, setChargement] = useState(true);
  const langue = params.lang === 'EN' ? 'EN' : 'FR';
  const t = translations[langue];
const [type, setType] = useState('');
const [standing, setStanding] = useState('');
  const [nom, setNom] = useState('');
  const [piedsConteneur, setPiedsConteneur] = useState('');
  const [typeLogement, setTypeLogement] = useState('');
  const [telephone, setTelephone] = useState('');
  const [notes, setNotes] = useState('');
  const [typeCommande, setTypeCommande] = useState('');
const [showDropdown, setShowDropdown] = useState(false);
const [natureBien, setNatureBien] = useState('');
const [showNatureDropdown, setShowNatureDropdown] = useState(false);
const [showSousLogement, setShowSousLogement] = useState(false);
const [showSousMaison, setShowSousMaison] = useState(false);
const [typeMaison, setTypeMaison] = useState('');
const [showSousAppartement, setShowSousAppartement] = useState(false);
const [typeAppartement, setTypeAppartement] = useState('');
const [typeChambre, setTypeChambre] = useState('');
const [showSousChambre, setShowSousChambre] = useState(false);
const [whatsappNumber, setWhatsappNumber] = useState('');
const [showSousStudio, setShowSousStudio] = useState(false);
const [typeStudio, setTypeStudio] = useState('');
const [showSousVehicule, setShowSousVehicule] = useState(false);
const [typeVehicule, setTypeVehicule] = useState('');
const [showFormVoiture, setShowFormVoiture] = useState(false);
const [villeDemandee, setVilleDemandee] = useState('');
const [customDelai, setCustomDelai] = useState('');
const [statutSocial, setStatutSocial] = useState('');
const [delaiLivraison, setDelaiLivraison] = useState('');
const [showDelaiDropdown, setShowDelaiDropdown] = useState(false);
const [quartierRecherche, setQuartierRecherche] = useState('');
const [sexe, setSexe] = useState('');
const [showSexeDropdown, setShowSexeDropdown] = useState(false);
const [showStatutDropdown, setShowStatutDropdown] = useState(false);
const [showVilleDropdown, setShowVilleDropdown] = useState(false);
const [sousTypeChambre, setSousTypeChambre] = useState('');
const [sousTypeStudio, setSousTypeStudio] = useState('');
const [sousTypeAppart, setSousTypeAppart] = useState('');
const [sousTypeMaison, setSousTypeMaison] = useState('');
const [sousTypeEcole, setSousTypeEcole] = useState('');
const [sousTypeCite, setSousTypeCite] = useState('');
const [sousTypeBureau, setSousTypeBureau] = useState('');
const [sousTypeImmeuble, setSousTypeImmeuble] = useState('');
const [sousTypeBoutique, setSousTypeBoutique] = useState('');
const [sousTypeFondCommerce, setSousTypeFondCommerce] = useState('');
const [budgetClient, setBudgetClient] = useState('');
const [typeTarification, setTypeTarification] = useState('');
const [secteurRecherche, setSecteurRecherche] = useState('');
const [modePaiement, setModePaiement] = useState('');
const [showPaiementDropdown, setShowPaiementDropdown] = useState(false);
const [avanceLocation, setAvanceLocation] = useState('');
const [cautionLocation, setCautionLocation] = useState('');
const [statutJuridique, setStatutJuridique] = useState('');

const [marque, setMarque] = useState('');
const [modele, setModele] = useState('');
const [transmission, setTransmission] = useState('');
const [carburant, setCarburant] = useState('');

const [statutTerrain, setStatutTerrain] = useState('');
const [reliefTerrain, setReliefTerrain] = useState('');
const [nbSignataires, setNbSignataires] = useState('');
const [numTitreFoncier, setNumTitreFoncier] = useState('');
const [superficie, setSuperficie] = useState('');

const [marqueVoiture, setMarqueVoiture] = useState('');
const [modeleVoiture, setModeleVoiture] = useState('');
const [boiteVitesse, setBoiteVitesse] = useState('');
const [typeMoteur, setTypeMoteur] = useState('');
const [etatVehicule, setEtatVehicule] = useState('');
const [origineEurope, setOrigineEurope] = useState('');
const [envoiEnCours, setEnvoiEnCours] = useState(false);

const estImmoClassique = [
  'Chambre','Studio','Appartement','Maison','Immeuble',
  'École','Cité','Boutique','Conteneur','Voiture',
  'Moto','Tricycle','Terrain','Station service'
].includes(natureBien);

const estHotel = sousTypeChambre === 'Hôtel';
const estMeuble =
  sousTypeChambre === 'Meublée' ||
  sousTypeStudio === 'Meublé' ||
  sousTypeAppart === 'Meublé';

const doitAfficherConditions =
  natureBien === 'Chambre' || natureBien === 'Studio' ||
  natureBien === 'Appartement' || natureBien === 'Maison';

useEffect(() => {
  const initPage = async () => {
    setTimeout(() => setChargement(false), 1000);
  };
  initPage();
}, []);

const confirmerCommande = async () => {
  if (!nom || !telephone) {
    Alert.alert("⚠️", t.alertError);
    return;
  }

  setEnvoiEnCours(true); // ← Début du chargement

  try {

    const clientId = await AsyncStorage.getItem('deviceId');

    console.log("CLIENT ID =", clientId);

    const nouvelleCommande = {
      id: `cmd_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      clientId: clientId,
      nom: nom?.trim(),
      telephone: telephone?.trim(),
      natureBien: natureBien?.trim(),
      typeCommande,
      budgetClient: (budgetClient || '').replace(/\s/g, ''),
      typeTarification,
      avanceLocation,
      cautionLocation,
      villeDemandee,
      quartierRecherche,
      secteurRecherche,
      sexe,
      statutSocial,
      delaiLivraison:
        delaiLivraison === 'Définissez vous-même'
          ? customDelai?.trim()
          : delaiLivraison,
      modePaiement,
      notes: notes?.trim(),
      date: new Date().toISOString(),
      sousTypeChambre,
      sousTypeStudio,
      sousTypeAppart,
      sousTypeMaison,
      sousTypeImmeuble,
      sousTypeBureau,
      sousTypeEcole,
      sousTypeCite,
      sousTypeBoutique,
      sousTypeFondCommerce,
      standing,
      boiteVitesse,
      typeMoteur,
      statutJuridique,
      reliefTerrain,
      nbSignataires,
      superficie,
      piedsConteneur,
    };

    console.log("Envoi de la commande vers Firestore...");
    console.log("Commande envoyée :", nouvelleCommande);

    await addDoc(
      collection(db, "commandes"),
      nouvelleCommande
    );

    console.log("Commande enregistrée dans Firestore");

    Alert.alert("✅", "Commande enregistrée avec succès");

  } catch (error) {
    console.log(error);
    Alert.alert("❌", "Une erreur est survenue.");
  } finally {
    setEnvoiEnCours(false); // ← Fin du chargement
  }
};

const resetInformations = () => {
  setSousTypeChambre(''); setSousTypeStudio(''); setSousTypeAppart('');
  setSousTypeMaison(''); setSousTypeImmeuble(''); setSousTypeBureau('');
  setSousTypeEcole(''); setSousTypeCite(''); setSousTypeBoutique('');
  setSousTypeFondCommerce(''); setStanding(''); setPiedsConteneur('');
  setMarqueVoiture(''); setModeleVoiture(''); setBoiteVitesse(''); setTypeMoteur('');
  setStatutJuridique(''); setReliefTerrain(''); setNbSignataires(''); setSuperficie('');
  setTypeTarification(''); setAvanceLocation(''); setCautionLocation('');
};

if (chargement) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#0a5d68" />
    </View>
  );
}

return (
  <SafeAreaView style={styles.container}>
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

      {/* HEADER */}
      <View style={styles.header}>
        <View style={{ width: 40 }} />
        <Text style={[styles.headerTitle, { marginLeft: -26 }]}>{t.title}</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* RÉCAP */}
      <View style={styles.resumeCard}>
        <Text style={styles.labelBadge}>{t.resume}</Text>
        <View style={styles.productContainer}>
          <Text style={styles.productTitleCenter}>{t.product}</Text>
          <View style={styles.separator} />
          <View style={styles.priceContainer}>
            <Text style={styles.priceBottom}>5 000 FCFA</Text>
          </View>
        </View>
      </View>

      {/* FORM */}
      <View style={styles.form}>

        <Text style={styles.inputLabel}>{t.name}</Text>
        <TextInput
          style={styles.input}
          placeholder={t.name}
          placeholderTextColor="#b0b8c1"
          value={nom}
          onChangeText={setNom}
          autoComplete="off"
          autoCorrect={false}
        />

        <Text style={styles.inputLabel}>{t.phone}</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 237678525900"
          placeholderTextColor="#b0b8c1"
          keyboardType="phone-pad"
          value={telephone}
          onChangeText={setTelephone}
          autoComplete="off"
          autoCorrect={false}
        />

        <Text style={styles.inputLabel}>Type de commande</Text>
        <TouchableOpacity
          style={styles.input}
          onPress={() => setShowDropdown(!showDropdown)}
        >
          <View style={styles.rowBetween}>
            <Text style={{ color: typeCommande ? '#1a1a2e' : '#b0b8c1', fontSize: 15 }}>
              {typeCommande || "Choisir (Achat, Location, Colocation)"}
            </Text>
            <Text style={styles.chevron}>{showDropdown ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>

        {showDropdown && (
          <View style={styles.dropdown}>
            {['ACHAT', 'LOCATION', 'COLOCATION'].map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.dropdownItem}
                onPress={() => { resetInformations(); setTypeCommande(item); setShowDropdown(false); }}
              >
                <Text style={styles.dropdownText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* NATURE DU BIEN */}
        <Text style={styles.inputLabel}>Nature du bien</Text>
        <View style={styles.gridContainer}>
          {['Chambre','Studio','Appartement','Maison','Immeuble','Espace bureau',
            'École','Cité','Boutique','Conteneur','Voiture','Moto','Tricycle',
            'Terrain','Fond de commerce','Station service'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.gridChip, natureBien === item && styles.chipActive]}
              onPress={() => { resetInformations(); setNatureBien(item); }}
            >
              <Text numberOfLines={1} style={[styles.gridChipText, natureBien === item && styles.chipTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* LOGEMENT */}
        {['Chambre','Studio','Appartement','Maison','Immeuble','École','Cité',
          'Boutique','Espace bureau','Fond de commerce','Conteneur'].includes(natureBien) && (
          <View style={styles.cardBox}>

            {natureBien !== 'Conteneur' && (
              <View style={{ marginBottom: 18 }}>
                <Text style={styles.sectionTitle}>Standing du bien</Text>
                <View style={styles.standingGrid}>
                  {['Classique','Moderne','Semi-moderne','Haut standing'].map((item) => (
                    <TouchableOpacity
                      key={item}
                      style={[styles.standingCard, standing === item && styles.standingCardActive]}
                      onPress={() => setStanding(item)}
                    >
                      <Text style={[styles.standingCardText, standing === item && styles.standingCardTextActive]}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <Text style={styles.sectionTitle}>Détails</Text>
            <View style={styles.rowWrap}>
              {natureBien === 'Chambre' && ['Vide','Meublée','Hôtel'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, sousTypeChambre === item && styles.subChipActive]} onPress={() => setSousTypeChambre(item)}>
                  <Text style={[styles.subChipText, sousTypeChambre === item && { color: '#fff' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
              {natureBien === 'Studio' && ['Vide','Meublé'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, sousTypeStudio === item && styles.subChipActive]} onPress={() => setSousTypeStudio(item)}>
                  <Text style={[styles.subChipText, sousTypeStudio === item && { color: '#fff' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
              {natureBien === 'Appartement' && ['Vide','Meublé'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, sousTypeAppart === item && styles.subChipActive]} onPress={() => setSousTypeAppart(item)}>
                  <Text style={[styles.subChipText, sousTypeAppart === item && { color: '#fff' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
              {natureBien === 'Maison' && ['Villa','Duplex'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, sousTypeMaison === item && styles.subChipActive]} onPress={() => setSousTypeMaison(item)}>
                  <Text style={[styles.subChipText, sousTypeMaison === item && { color: '#fff' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
              {natureBien === 'Immeuble' && ['Résidentiel','Commercial','Mixte','Meublé','Vide','Avec locataires'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, sousTypeImmeuble === item && styles.subChipActive]} onPress={() => setSousTypeImmeuble(item)}>
                  <Text style={[styles.subChipText, sousTypeImmeuble === item && { color: '#FFF' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
              {natureBien === 'Espace bureau' && ['Vide','Meublé'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, sousTypeBureau === item && styles.subChipActive]} onPress={() => setSousTypeBureau(item)}>
                  <Text style={[styles.subChipText, sousTypeBureau === item && { color: '#FFF' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
              {natureBien === 'École' && ['École primaire','Collège','IPES'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, sousTypeEcole === item && styles.subChipActive]} onPress={() => setSousTypeEcole(item)}>
                  <Text style={[styles.subChipText, sousTypeEcole === item && { color: '#FFF' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
              {natureBien === 'Cité' && ['Vide','Meublé'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, sousTypeCite === item && styles.subChipActive]} onPress={() => setSousTypeCite(item)}>
                  <Text style={[styles.subChipText, sousTypeCite === item && { color: '#FFF' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
              {natureBien === 'Boutique' && ['Petite surface','Moyenne surface','Grande surface'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, sousTypeBoutique === item && styles.subChipActive]} onPress={() => setSousTypeBoutique(item)}>
                  <Text style={[styles.subChipText, sousTypeBoutique === item && { color: '#FFF' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
              {natureBien === 'Fond de commerce' && ['Petite surface','Moyenne surface','Grande surface'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, sousTypeFondCommerce === item && styles.subChipActive]} onPress={() => setSousTypeFondCommerce(item)}>
                  <Text style={[styles.subChipText, sousTypeFondCommerce === item && { color: '#FFF' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
              {natureBien === 'Conteneur' && ['20 Pieds','40 Pieds'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, piedsConteneur === item && styles.subChipActive]} onPress={() => setPiedsConteneur(item)}>
                  <Text style={[styles.subChipText, piedsConteneur === item && { color: '#fff' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* VEHICULE */}
        {['Voiture','Moto','Tricycle'].includes(natureBien) && (
          <View style={styles.cardBox}>
            <Text style={styles.sectionTitle}>Informations du véhicule</Text>
            <TextInput style={styles.input} placeholder="Marque (Toyota, Honda...)" placeholderTextColor="#b0b8c1" value={marqueVoiture} onChangeText={setMarqueVoiture} />
            <TextInput style={styles.input} placeholder="Modèle (Corolla, RAV4...)" placeholderTextColor="#b0b8c1" value={modeleVoiture} onChangeText={setModeleVoiture} />
            <Text style={styles.sectionTitle}>Boîte de vitesse</Text>
            <View style={styles.rowWrap}>
              {['Manuelle','Automatique'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, boiteVitesse === item && styles.subChipActive]} onPress={() => setBoiteVitesse(item)}>
                  <Text style={[styles.subChipText, boiteVitesse === item && { color: '#fff' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.sectionTitle}>Type de moteur</Text>
            <View style={styles.rowWrap}>
              {['Essence','Diesel','Hybride','Électrique'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, typeMoteur === item && styles.subChipActive]} onPress={() => setTypeMoteur(item)}>
                  <Text style={[styles.subChipText, typeMoteur === item && { color: '#fff' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* TERRAIN */}
        {(natureBien === 'Terrain' || natureBien === 'Station service') && (
          <View style={styles.cardBox}>
            <Text style={styles.sectionTitle}>Statut juridique</Text>
            <View style={styles.rowWrap}>
              {['Titré','Non titré'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, statutJuridique === item && styles.subChipActive]} onPress={() => setStatutJuridique(item)}>
                  <Text style={[styles.subChipText, statutJuridique === item && { color: '#fff' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.sectionTitle}>Relief du terrain souhaité</Text>
            <View style={styles.rowWrap}>
              {['Plat','Chute','En pente brute','En pente légère'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, reliefTerrain === item && styles.subChipActive]} onPress={() => setReliefTerrain(item)}>
                  <Text style={[styles.subChipText, reliefTerrain === item && { color: '#fff' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {statutJuridique === 'Titré' && (
              <>
                <Text style={[styles.sectionTitle, { marginTop: 15 }]}>Nombre maximum de signataires voulus</Text>
                <TextInput style={styles.input} placeholder="Ex: 1, 2, 3..." placeholderTextColor="#b0b8c1" keyboardType="numeric" value={nbSignataires} onChangeText={setNbSignataires} />
              </>
            )}
            <TextInput style={styles.input} placeholder="Superficie (m²)" placeholderTextColor="#b0b8c1" keyboardType="numeric" value={superficie} onChangeText={setSuperficie} />
          </View>
        )}

        <Text style={styles.inputLabel}>{t.notes}</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder={t.notes}
          placeholderTextColor="#b0b8c1"
          multiline
          numberOfLines={4}
          value={notes}
          onChangeText={setNotes}
        />

        <Text style={[styles.inputLabel, { marginTop: -15 }]}>Budget du client</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 25 000 000 FCFA"
          placeholderTextColor="#b0b8c1"
          keyboardType="numeric"
          value={budgetClient}
          autoComplete="off"
          autoCorrect={false}
          onChangeText={(text) => {
            const numericValue = text.replace(/\D/g, '');
            const formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
            setBudgetClient(formattedValue);
          }}
        />

        {/* TARIFICATION */}
        {(typeCommande === 'LOCATION' || typeCommande === 'COLOCATION') && (
          <View style={{ marginTop: -8, marginBottom: 15 }}>
            <Text style={styles.sectionTitle}>Tarif appliqué</Text>
            <View style={styles.rowWrap}>
              {['Par heure','La nuitée','24h','La semaine','Par mois','Annuelle'].map((item) => (
                <TouchableOpacity key={item} style={[styles.subChip, typeTarification === item && styles.subChipActive]} onPress={() => setTypeTarification(item)}>
                  <Text style={[styles.subChipText, typeTarification === item && { color: '#fff' }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* AVANCE & CAUTION */}
        {typeCommande === 'LOCATION' &&
          ['Chambre','Studio','Appartement','Maison','Immeuble','Espace bureau','Cité','Boutique','Fond de commerce'].includes(natureBien) &&
          !estMeuble && !estHotel && (
          <View style={styles.cardBox}>
            <Text style={styles.sectionTitle}>Conditions de location</Text>
            <TextInput style={styles.input} placeholder="Avance demandée (en mois)" placeholderTextColor="#b0b8c1" keyboardType="numeric" value={avanceLocation} onChangeText={setAvanceLocation} />
            <TextInput style={styles.input} placeholder="Caution demandée (en mois)" placeholderTextColor="#b0b8c1" keyboardType="numeric" value={cautionLocation} onChangeText={setCautionLocation} />
          </View>
        )}

        {/* VILLE */}
        <Text style={styles.inputLabel}>Ville (s) recherchée (s)</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowVilleDropdown(!showVilleDropdown)}>
          <View style={styles.rowBetween}>
            <Text style={{ color: villeDemandee ? '#1a1a2e' : '#b0b8c1', fontSize: 15 }}>{villeDemandee || 'Choisir une ville'}</Text>
            <Text style={styles.chevron}>{showVilleDropdown ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>
        {showVilleDropdown && (
          <View style={styles.dropdown}>
            {['Douala','Yaoundé','Douala/Yaoundé'].map((item) => (
              <TouchableOpacity key={item} style={styles.dropdownItem} onPress={() => { setVilleDemandee(item); setShowVilleDropdown(false); }}>
                <Text style={styles.dropdownText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.inputLabel}>Quartier (s) recherché (s)</Text>
        <TextInput style={styles.input} placeholder="Ex: Bastos, Bonamoussadi, Odza..." placeholderTextColor="#b0b8c1" value={quartierRecherche} onChangeText={setQuartierRecherche} />

        <Text style={styles.inputLabel}>Secteur (s) recherché (s) / optionnel</Text>
        <TextInput style={styles.input} placeholder="Ex: Résidentiel, commercial, calme..." placeholderTextColor="#b0b8c1" value={secteurRecherche} onChangeText={setSecteurRecherche} />

        {/* STATUT SOCIAL */}
        <Text style={styles.inputLabel}>Statut social</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowStatutDropdown(!showStatutDropdown)}>
          <View style={styles.rowBetween}>
            <Text style={{ color: statutSocial ? '#1a1a2e' : '#b0b8c1', fontSize: 15 }}>{statutSocial || 'Choisir un statut'}</Text>
            <Text style={styles.chevron}>{showStatutDropdown ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>
        {showStatutDropdown && (
          <View style={styles.dropdown}>
            {["Diaspora","Chef d'entreprise","Salarié (e)/Fonctionnaire","Salarié (e)/Privé","Commerçant (e)","Débrouillard","Étudiant (e)","Élève"].map((item) => (
              <TouchableOpacity key={item} style={styles.dropdownItem} onPress={() => { setStatutSocial(item); setShowStatutDropdown(false); }}>
                <Text style={styles.dropdownText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* SEXE */}
        <Text style={styles.inputLabel}>Sexe</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowSexeDropdown(!showSexeDropdown)}>
          <View style={styles.rowBetween}>
            <Text style={{ color: sexe ? '#1a1a2e' : '#b0b8c1', fontSize: 15 }}>{sexe || 'Choisir le sexe'}</Text>
            <Text style={styles.chevron}>{showSexeDropdown ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>
        {showSexeDropdown && (
          <View style={styles.dropdown}>
            {['F','M'].map((item) => (
              <TouchableOpacity key={item} style={styles.dropdownItem} onPress={() => { setSexe(item); setShowSexeDropdown(false); }}>
                <Text style={styles.dropdownText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* DÉLAI */}
        <Text style={styles.inputLabel}>Définissez le délai de livraison de votre commande</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowDelaiDropdown(!showDelaiDropdown)}>
          <View style={styles.rowBetween}>
            <Text style={{ color: delaiLivraison ? '#1a1a2e' : '#b0b8c1', fontSize: 15 }}>{delaiLivraison || 'Choisir un délai'}</Text>
            <Text style={styles.chevron}>{showDelaiDropdown ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>
        {showDelaiDropdown && (
          <View style={styles.dropdown}>
            {["(24h) Super urgent","(Aujourd'hui) Super urgent","(3 jours) Urgent","(1 semaine) Normal","(2 semaines) Normal","(1 mois) Long","Flexible","Définissez vous-même"].map((item) => (
              <TouchableOpacity key={item} style={styles.dropdownItem} onPress={() => { setDelaiLivraison(item); setShowDelaiDropdown(false); }}>
                <Text style={styles.dropdownText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        {delaiLivraison === 'Définissez vous-même' && (
          <TextInput style={styles.input} placeholder="Ex: 10 jours, avant fin du mois..." placeholderTextColor="#b0b8c1" value={customDelai} onChangeText={setCustomDelai} />
        )}

        {/* PAIEMENT */}
        <Text style={styles.inputLabel}>Mode de paiement</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowPaiementDropdown(!showPaiementDropdown)}>
          <View style={styles.rowBetween}>
            <Text style={{ color: modePaiement ? '#1a1a2e' : '#b0b8c1', fontSize: 15 }}>{modePaiement || 'Choisir un mode de paiement'}</Text>
            <Text style={styles.chevron}>{showPaiementDropdown ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>
        {showPaiementDropdown && (
          <View style={styles.dropdown}>
            {['Espèce','OM/MOMO'].map((item) => (
              <TouchableOpacity key={item} style={styles.dropdownItem} onPress={() => { setModePaiement(item); setShowPaiementDropdown(false); }}>
                <Text style={styles.dropdownText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

      </View>

      {/* BOUTON CONFIRMER */}
    <TouchableOpacity
  style={styles.btnValider}
  onPress={confirmerCommande}
  activeOpacity={0.85}
  disabled={envoiEnCours}
>
  {envoiEnCours ? (
    <ActivityIndicator color="#fff" />
  ) : (
    <Text style={styles.textValider}>{t.confirm}</Text>
  )}
</TouchableOpacity>
    </ScrollView>
  </SafeAreaView>
);
}

const C = {
  primary: '#0a5d68',
  primaryLight: '#e8f4f6',
  primarySoft: 'rgba(10,93,104,0.08)',
  accent: '#00b4d8',
  text: '#1a1a2e',
  textMid: '#4a5568',
  textLight: '#b0b8c1',
  bg: '#f8fafc',
  white: '#ffffff',
  border: '#e8edf2',
  success: '#10b981',
};

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.bg,
  },

  // ── HEADER ──────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingTop: 8,
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: C.primary,
    textAlign: 'center',
    letterSpacing: 1.2,
  },

  // ── RECAP CARD ──────────────────────────────────────
  resumeCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 22,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },

  labelBadge: {
    fontSize: 11,
    color: C.primary,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 14,
    opacity: 0.7,
  },

  productContainer: {
    alignItems: 'center',
  },

  productTitleCenter: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
    color: C.textMid,
    marginBottom: 12,
  },

  separator: {
    height: 1,
    backgroundColor: C.border,
    width: '40%',
    marginBottom: 12,
  },

  priceContainer: {
    alignItems: 'center',
  },

  priceBottom: {
    fontSize: 36,
    fontWeight: '900',
    color: C.primary,
    letterSpacing: -0.5,
  },

  // ── FORM ────────────────────────────────────────────
  form: {
    marginBottom: 8,
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: C.textMid,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  input: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    color: C.text,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },

  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },

  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  chevron: {
    fontSize: 12,
    color: C.primary,
    fontWeight: '700',
  },

  // ── DROPDOWN ────────────────────────────────────────
  dropdown: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 14,
    marginTop: -12,
    marginBottom: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },

  dropdownItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderColor: C.border,
  },

  dropdownText: {
    fontSize: 15,
    color: C.text,
    fontWeight: '500',
  },

  // ── GRID NATURE DU BIEN ─────────────────────────────
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },

  gridChip: {
    width: '31%',
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },

  chipActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },

  gridChipText: {
    color: C.textMid,
    fontWeight: '600',
    fontSize: 11,
    textAlign: 'center',
  },

  chipTextActive: {
    color: C.white,
  },

  // ── CARD BOX ────────────────────────────────────────
  cardBox: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: C.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 10,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  // ── STANDING ────────────────────────────────────────
  standingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },

  standingCard: {
    width: '48%',
    backgroundColor: C.bg,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
  },

  standingCardActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },

  standingCardText: {
    color: C.textMid,
    fontWeight: '700',
    fontSize: 12,
    textAlign: 'center',
  },

  standingCardTextActive: {
    color: C.white,
  },

  // ── SUB CHIPS ───────────────────────────────────────
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },

  subChip: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    backgroundColor: C.bg,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.border,
  },

  subChipActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },

  subChipText: {
    color: C.textMid,
    fontWeight: '600',
    fontSize: 12,
  },

  // ── BOUTON VALIDER ──────────────────────────────────
 btnValider: {
  backgroundColor: C.primary,
  paddingVertical: 14, // réduit l'épaisseur
  borderRadius: 16,
  alignItems: 'center',
  marginTop: -5, // remonte légèrement le bouton
  marginBottom: 15, // évite qu'il soit caché par la barre du téléphone
  shadowColor: C.primary,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.25,
  shadowRadius: 8,
  elevation: 4,
},
  textValider: {
    color: C.white,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1,
  },

  // Unused but kept for compatibility
  title: { fontSize: 24, fontWeight: 'bold', color: C.primary, marginBottom: 25 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.primaryLight, justifyContent: 'center', alignItems: 'center' },
  backText: { fontSize: 26, color: C.primary, fontWeight: 'bold' },
  btnRetour: { marginTop: 15, alignItems: 'center', padding: 10 },
  textRetour: { color: C.textMid, fontSize: 14 },
  subContainer: { backgroundColor: C.bg, borderRadius: 8, marginHorizontal: 10, marginBottom: 8, borderWidth: 1, borderColor: C.border },
  subDropdown: { backgroundColor: C.primaryLight, borderRadius: 8, marginHorizontal: 15, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(10,93,104,0.12)' },
  subTitle: { fontSize: 11, color: C.primary, fontWeight: 'bold', marginLeft: 8, marginTop: 5 },
  subItem: { padding: 10, borderBottomWidth: 1, borderColor: C.border },
  subText: { color: C.text, fontWeight: '600' },
});