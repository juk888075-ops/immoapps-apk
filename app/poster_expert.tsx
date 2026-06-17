import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  ScrollView, SafeAreaView, Alert, Image, Platform 
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function PosterExpert() {
  const router = useRouter();
  
  // --- ÉTATS DU FORMULAIRE ---
  const [cabinet, setCabinet] = useState('');
  const [telephone, setTelephone] = useState('');
  const [experience, setExperience] = useState('');
  const [ville, setVille] = useState('');
  const [quartier, setQuartier] = useState('');
  const [image, setImage] = useState<string | null>(null);
const [video, setVideo] = useState<string | null>(null);
  // --- LOGIQUE TYPE D'EXPERT ---
  const [typesExpert, setTypesExpert] = useState<string[]>([]);
  const toggleTypeExpert = (type: string) => {
    if (typesExpert.includes(type)) {
      setTypesExpert(typesExpert.filter(t => t !== type));
    } else {
      setTypesExpert([...typesExpert, type]);
    }
  };

  // --- LOGIQUE SERVICES FINANCIERS ---
  const servicesFinanciers = [
    "Immatriculation", "Duplicatum", "Mutation par décès", 
    "Rattachement", "Ouverture des routes", "Lotissement", "Tous"
  ];
  const [servicesSelectionnes, setServicesSelectionnes] = useState<string[]>([]);

  const toggleService = (service: string) => {
    if (service === "Tous") {
      setServicesSelectionnes(servicesSelectionnes.includes("Tous") ? [] : ["Tous"]);
    } else {
      let nouveaux = servicesSelectionnes.filter(s => s !== "Tous");
      if (nouveaux.includes(service)) {
        setServicesSelectionnes(nouveaux.filter(s => s !== service));
      } else {
        setServicesSelectionnes([...nouveaux, service]);
      }
    }
  };

  // --- LOGIQUE PAYS ---
  const listePays = [
    "Cameroun", "Gabon", "Congo", "Tchad", "Centrafrique", 
    "Guinée Equatoriale", "Côte d'Ivoire", "Sénégal", "Mali", "Bénin", "Togo", "Burkina Faso"
  ];
  const [paysSelectionnes, setPaysSelectionnes] = useState<string[]>(["Cameroun"]);

  const togglePays = (p: string) => {
    if (paysSelectionnes.includes(p)) {
      setPaysSelectionnes(paysSelectionnes.filter(item => item !== p));
    } else {
      setPaysSelectionnes([...paysSelectionnes, p]);
    }
  };

  // --- GESTION DE LA PHOTO ---
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

const pickVideo = async () => {
  const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permissionResult.granted) {
    Alert.alert("Erreur", "L'accès aux vidéos est nécessaire.");
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Videos,
    quality: 0.5,
  });

  if (!result.canceled) {
    setVideo(result.assets[0].uri);
    console.log("Vidéo sélectionnée :", result.assets[0].uri);
  }
};


  // --- LOGIQUE DE PUBLICATION (MISE À JOUR SÉCURISÉE) ---
  const handlePublish = async () => {
    if (!cabinet || !ville || typesExpert.length === 0) {
      Alert.alert("Champs manquants", "Veuillez remplir le nom du cabinet, choisir une expertise et une ville.");
      return;
    }

    try {
      // 1. RÉCUPÉRATION DE L'ID PHYSIQUE DU TÉLÉPHONE
      let idUniquePhysique = "";
      if (Platform.OS === 'android') {
        const androidId = Application.getAndroidId();
        idUniquePhysique = androidId || "android-id-unknown";
      } else {
        const iosId = await Application.getIosIdForVendorAsync();
        idUniquePhysique = iosId || "ios-id-unknown";
      }

      const matriculeLicence = `LIC-${idUniquePhysique.toUpperCase()}`;

      // 2. ENREGISTRER CET ID POUR LA SÉCURITÉ ET LE BUREAU
      await AsyncStorage.setItem('mon_vendeur_id', matriculeLicence); 
      await AsyncStorage.setItem('mon_id_expert', matriculeLicence); 

      // Nettoyage du numéro de téléphone pour WhatsApp (que des chiffres)
      const telNettoye = telephone.replace(/[^0-9]/g, '');

      // 3. CRÉATION DE L'OBJET ANNONCE
      const nouvelleAnnonceExpert = {
        id: `EXP-${Date.now()}`, 
        vendeurId: matriculeLicence, 
        typeVendeur: 'Expert',
        cabinet: cabinet, 
        telephone: telNettoye,
        image: image,
        typesExpert: JSON.stringify(typesExpert), 
        paysSelectionnes: JSON.stringify(paysSelectionnes),
        villeAnnonce: ville, 
        quartier: quartier,
        experience: experience,
        servicesSelectionnes: JSON.stringify(servicesSelectionnes),
        datePublication: new Date().toISOString()
      };

      // 4. SAUVEGARDE GLOBALE AVEC FILTRE ANTI-DOUBLON
      const listeExistante = await AsyncStorage.getItem('liste_annonces');
      let tableauAnnonces = listeExistante ? JSON.parse(listeExistante) : [];
      
      // On retire l'ancienne version du profil s'il existe déjà sur ce téléphone
      tableauAnnonces = tableauAnnonces.filter((item: any) => item.vendeurId !== matriculeLicence);

      const miseAJourListe = [nouvelleAnnonceExpert, ...tableauAnnonces];
      await AsyncStorage.setItem('liste_annonces', JSON.stringify(miseAJourListe));

      Alert.alert(
        "Profil Enregistré !",
        "Votre licence est maintenant active sur cet appareil.",
        [
          { text: "Accéder au Dashboard", onPress: () => router.push('/expert_dashboard') }
        ]
      );
    } catch (error) {
      console.error("Erreur technique:", error);
      Alert.alert("Erreur", "Impossible de valider votre publication.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <Text style={styles.headerTitle}>Profil Professionnel</Text>
        <Text style={styles.subTitle}>Configurez votre licence liée à cet appareil</Text>

        {/* PHOTO DE PROFIL */}
        <TouchableOpacity style={styles.photoContainer} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={styles.photoPro} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <MaterialCommunityIcons name="account-tie" size={40} color="#0a5d68" />
              <Text style={styles.photoText}>Photo de profil</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.form}>
          <Text style={styles.label}>Nom Complet ou Cabinet</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Ex: Cabinet Juridique et Foncier" 
            value={cabinet}
            onChangeText={setCabinet}
          />

          <Text style={styles.label}>Expertises (Sélectionnez une ou plusieurs) :</Text>
          <View style={styles.typeGrid}>
            {['Géomètre', 'Notaire', 'Financier'].map((type) => (
              <TouchableOpacity 
                key={type}
                style={[styles.typeBtn, typesExpert.includes(type) && styles.typeBtnActive]}
                onPress={() => toggleTypeExpert(type)}
              >
                <Text style={[styles.typeBtnText, typesExpert.includes(type) && styles.typeBtnTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* SERVICES FINANCIERS */}
          {typesExpert.includes('Financier') && (
            <View style={styles.specialSection}>
              <Text style={styles.specialLabel}>💎 Services financiers proposés :</Text>
              <View style={styles.servicesGrid}>
                {servicesFinanciers.map((s, i) => (
                  <TouchableOpacity 
                    key={i}
                    style={[styles.serviceBadge, servicesSelectionnes.includes(s) && styles.serviceBadgeActive]}
                    onPress={() => toggleService(s)}
                  >
                    <Text style={[styles.serviceText, servicesSelectionnes.includes(s) && styles.serviceTextActive]}>
                      {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <Text style={styles.label}>Années d'expérience</Text>
          <TextInput style={styles.input} placeholder="Ex: 10" keyboardType="numeric" value={experience} onChangeText={setExperience} />
          
          <Text style={styles.label}>Numéro WhatsApp (ex: 237690123456)</Text>
          <TextInput style={styles.input} placeholder="Sans espaces ni symboles" keyboardType="phone-pad" value={telephone} onChangeText={setTelephone} />
          
          <Text style={styles.label}>Zones d'intervention (Pays) :</Text>
          <View style={styles.servicesGrid}>
            {listePays.map((p, i) => (
              <TouchableOpacity 
                key={i}
                style={[styles.paysBadge, paysSelectionnes.includes(p) && styles.paysBadgeActive]}
                onPress={() => togglePays(p)}
              >
                <Text style={[styles.paysText, paysSelectionnes.includes(p) && styles.paysTextActive]}>
                  {p}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.row}>
            <View style={{flex: 1, marginRight: 10}}>
              <Text style={styles.label}>Ville principale</Text>
              <TextInput style={styles.input} placeholder="Ex: Yaoundé" value={ville} onChangeText={setVille} />
            </View>
            <View style={{flex: 1}}>
              <Text style={styles.label}>Quartier</Text>
              <TextInput style={styles.input} placeholder="Ex: Bastos" value={quartier} onChangeText={setQuartier} />
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handlePublish}>
          <Text style={styles.submitBtnText}>Enregistrer ma licence pro</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB' },
  scrollContent: { padding: 20 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#0a5d68' },
  subTitle: { fontSize: 13, color: '#64748b', marginBottom: 15 },
  photoContainer: { alignItems: 'center', marginBottom: 15 },
  photoPlaceholder: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#0a5d68' },
  photoPro: { width: 90, height: 90, borderRadius: 45 },
  photoText: { fontSize: 8, color: '#0a5d68', marginTop: 2 },
  form: { marginBottom: 25 },
  label: { fontSize: 13, fontWeight: '700', color: '#1e293b', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#FFF', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', fontSize: 14 },
  row: { flexDirection: 'row' },
  typeGrid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  typeBtn: { flex: 1, paddingVertical: 10, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#0a5d68', borderRadius: 8, alignItems: 'center', marginHorizontal: 3 },
  typeBtnActive: { backgroundColor: '#0a5d68' },
  typeBtnText: { color: '#0a5d68', fontWeight: 'bold', fontSize: 11 },
  typeBtnTextActive: { color: '#FFF' },
  specialSection: { backgroundColor: '#e0f2f1', padding: 12, borderRadius: 10, marginTop: 15, borderWidth: 1, borderColor: '#b2dfdb' },
  specialLabel: { fontSize: 12, fontWeight: 'bold', color: '#00695c', marginBottom: 8 },
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  serviceBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 15, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#00695c', marginRight: 5, marginBottom: 5 },
  serviceBadgeActive: { backgroundColor: '#00695c' },
  serviceText: { color: '#00695c', fontSize: 10, fontWeight: '600' },
  serviceTextActive: { color: '#FFF' },
  paysBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#64748b', marginRight: 5, marginBottom: 5 },
  paysBadgeActive: { backgroundColor: '#64748b' },
  paysText: { color: '#64748b', fontSize: 10, fontWeight: '600' },
  paysTextActive: { color: '#FFF' },
  submitBtn: { backgroundColor: '#0a5d68', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  submitBtnText: { color: '#FFF', fontWeight: '800', fontSize: 15 }
});