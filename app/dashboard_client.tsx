import React, { useEffect, useState, useMemo } from 'react';
import { StatusBar } from 'react-native';
import { FlatList } from 'react-native';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Linking, Image, Alert, Pressable, TextInput, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, query, where, onSnapshot, getDocs } from "firebase/firestore";
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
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
export const auth = getAuth(app);
export const db = getFirestore(app);

// ─── RÔLES AUTORISÉS À VOIR TOUTES LES COMMANDES ─────────────────────────────
const ROLES_AUTORISES = [
  'agent', 'proprietaire', 'expert',
  'Agent immobilier', 'Propriétaire', 'Expert Foncier'
];

export default function DashboardClient() {

  const [commandes, setCommandes] = useState<any[]>([]);
  const [nbAnciennesCommandes, setNbAnciennesCommandes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFiltres, setShowFiltres] = useState(false);
  const [filtreCommande, setFiltreCommande] = useState('');
  const [filtreVille, setFiltreVille] = useState('');
  const [filtreQuartier, setFiltreQuartier] = useState('');
  const [filtreNature, setFiltreNature] = useState('');
  const [filtreDelai, setFiltreDelai] = useState('');

  // ─── ÉTAT DU RÔLE ──────────────────────────────────────────────────────────
  const [roleUtilisateur, setRoleUtilisateur] = useState<string | null>(null);
  const [roleVrifie, setRoleVerifie] = useState(false); // true quand la vérif est terminée

  // ─── VÉRIFICATION DU RÔLE AU DÉMARRAGE ────────────────────────────────────
  useEffect(() => {
    const verifierEtCharger = async () => {
      try {
        // 1. Récupérer ou créer le deviceId
        let deviceId = await AsyncStorage.getItem('deviceId');
        if (!deviceId) {
          if (Platform.OS === 'android') {
            deviceId = await Application.getAndroidId();
          } else {
            const iosId = await Application.getIosIdForVendorAsync();
            deviceId = iosId ?? `device_${Date.now()}`;
          }
          await AsyncStorage.setItem('deviceId', deviceId!);
        }

        console.log('DEVICE ID =', deviceId);

        // 2. Chercher le rôle dans Firestore collection "users"
        const q = query(
          collection(db, 'users'),
          where('deviceId', '==', deviceId)
        );
        const snap = await getDocs(q);

        let role: string | null = null;
        snap.forEach(doc => {
          role = doc.data().role ?? null;
        });

        console.log('ROLE TROUVÉ =', role);
        setRoleUtilisateur(role);
        setRoleVerifie(true);

      } catch (error) {
        console.log('Erreur vérification rôle:', error);
        setRoleVerifie(true); // on continue même en cas d'erreur
      }
    };

    verifierEtCharger();
  }, []);

  // ─── CHARGEMENT DES COMMANDES (seulement si rôle autorisé) ────────────────
  useEffect(() => {
    if (!roleVrifie) return; // attendre que la vérif soit terminée

    // Si le rôle n'est PAS autorisé → pas de chargement
    if (!roleUtilisateur || !ROLES_AUTORISES.includes(roleUtilisateur)) {
      setLoading(false);
      return;
    }

    // Rôle autorisé → charger TOUTES les commandes
    const q = query(collection(db, 'commandes'));

   const unsubscribe = onSnapshot(q, (snapshot) => {

  const data = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  }));

  // Si ce n'est pas le premier chargement
  if (
    nbAnciennesCommandes > 0 &&
    data.length > nbAnciennesCommandes
  ) {
    Alert.alert(
      "🔔 Nouvelle commande",
      "Une nouvelle commande vient d'être publiée."
    );
  }

  setNbAnciennesCommandes(data.length);

  setCommandes(data);

  setLoading(false);

},
    
    (error) => {
      console.log('Erreur chargement commandes:', error);
      setLoading(false);
    });

    return () => unsubscribe();
 }, [roleVrifie, roleUtilisateur, nbAnciennesCommandes]);

  // ─── WHATSAPP ──────────────────────────────────────────────────────────────
const ouvrirWhatsApp = async (
  telephone: string,
  nom: string,
  natureBien: string,
  prix: number,
  item: any
) => {
  try {
    let net = telephone.replace(/\D/g, '');
    if (!net.startsWith('237')) net = '237' + net;

   const message =
  `Bonjour ${nom}, je vous contacte concernant votre commande sur (i).\n\n` +
  `📌 Nature du bien : ${natureBien}\n` +
  `📍 Ville : ${item?.villeDemandee || 'Non précisée'}\n` +
  `🏘️ Quartier : ${item?.quartierRecherche || 'Non précisé'}\n` +
  `📝 Précisions : ${item?.notes || 'Aucune précision'}\n\n` +
  `💰 Budget : ${prix.toLocaleString()} FCFA`;

    const url = `https://wa.me/${net}?text=${encodeURIComponent(message)}`;

    // ✅ CHANGEMENT MINIMAL ICI
    try {
      await Linking.openURL(url);
    } catch (e) {
      Alert.alert('Erreur', 'Impossible d\'ouvrir WhatsApp');
    }

  } catch (error) {
    console.log('Erreur WhatsApp:', error);
  }
};

  // ─── DATE RELATIVE ─────────────────────────────────────────────────────────
  const formatPublicationDate = (dateString: string) => {
    const date = new Date(dateString);
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours} h`;
    if (days === 0) return "Aujourd'hui";
    if (days === 1) return "Hier";
    if (days < 7) return `Il y a ${days} jours`;
    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `Il y a ${weeks} semaine(s)`;
    const months = Math.floor(days / 30);
    return `Il y a ${months} mois`;
  };

  // ─── FILTRES ────────────────────────────────────────────────────────────────
  const commandesFiltrees = useMemo(() => {
    return commandes.filter((item) => {
      const matchCommande = !filtreCommande || item.typeCommande === filtreCommande;
      const matchVille = !filtreVille || item.villeDemandee === filtreVille;
      const matchQuartier = !filtreQuartier || (item.quartierRecherche?.toLowerCase().includes(filtreQuartier.toLowerCase()));
      const matchNature = !filtreNature || (item.natureBien?.toLowerCase().includes(filtreNature.toLowerCase()));
      const matchDelai = !filtreDelai || (item.delaiLivraison?.toLowerCase().includes(filtreDelai.toLowerCase()));
      return matchCommande && matchVille && matchQuartier && matchNature && matchDelai;
    });
  }, [commandes, filtreCommande, filtreVille, filtreQuartier, filtreNature, filtreDelai]);

  // ─── ÉCRAN ACCÈS REFUSÉ ────────────────────────────────────────────────────
  const ecranAccesRefuse = () => (
    <View style={styles.accesRefuseContainer}>
      <Text style={styles.accesRefuseIcon}>🔒</Text>
      <Text style={styles.accesRefuseTitre}>Accès Restreint</Text>
      <Text style={styles.accesRefuseTexte}>
        Cette section est réservée aux agents immobiliers, propriétaires et experts fonciers.
      </Text>
      <Text style={styles.accesRefuseTexte}>
        Contactez-nous pour activer votre accès professionnel.
      </Text>
      <TouchableOpacity
        style={styles.accesRefuseBtn}
        onPress={() => {
          const msg = "Bonjour, je souhaite activer mon accès professionnel sur l'application i.";
          Linking.openURL(`https://wa.me/237683406313?text=${encodeURIComponent(msg)}`);
        }}
      >
        <Text style={styles.accesRefuseBtnText}>Activer mon accès WhatsApp</Text>
      </TouchableOpacity>
    </View>
  );

  // ─── RENDU ─────────────────────────────────────────────────────────────────

  // Attendre la vérification du rôle
  if (!roleVrifie) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0a5d68" />
        <Text style={{ marginTop: 12, color: '#0a5d68', fontWeight: '600' }}>Vérification en cours...</Text>
      </View>
    );
  }

  // Rôle non autorisé
  if (!roleUtilisateur || !ROLES_AUTORISES.includes(roleUtilisateur)) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerSubTitle}>Tableau de bord</Text>
        </View>
        {ecranAccesRefuse()}
      </View>
    );
  }

  // Rôle autorisé → affichage normal
  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.headerSubTitle}>
              {commandesFiltrees.length} commande(s)
            </Text>
            {/* Badge rôle */}
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>
               {roleUtilisateur === 'Agent immobilier' ? '🏠 Agent immobilier'
  : roleUtilisateur === 'Propriétaire' ? '🔑 Propriétaire'
  : '📋 Expert Foncier'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.filterToggle}
            activeOpacity={0.85}
            onPress={() => setShowFiltres(!showFiltres)}
          >
            <Text style={styles.filterToggleText}>
              {showFiltres ? 'Fermer ▲' : 'Filtres ▼'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* FILTRES */}
        {showFiltres && (
          <View style={styles.filterBox}>
            <Text style={styles.filterTitle}>Recherche rapide</Text>
            <TextInput
              style={styles.searchModern}
              placeholder="Quartier..."
              placeholderTextColor="#94A3B8"
              value={filtreQuartier}
              onChangeText={setFiltreQuartier}
            />
            <TextInput
              style={[styles.searchModern, { marginTop: 10 }]}
              placeholder="Nature du bien... ex: Appartement, Maison..."
              placeholderTextColor="#94A3B8"
              value={filtreNature}
              onChangeText={setFiltreNature}
            />

            <Text style={[styles.filterTitle, { marginTop: 15 }]}>Type de commande</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[{ label: 'Tous', value: '' }, { label: 'ACHAT', value: 'ACHAT' }, { label: 'LOCATION', value: 'LOCATION' }, { label: 'COLOCATION', value: 'COLOCATION' }].map((item) => (
                <TouchableOpacity key={item.value} style={[styles.filterChip, filtreCommande === item.value && styles.filterChipActive]} onPress={() => setFiltreCommande(item.value)}>
                  <Text style={[styles.filterChipText, filtreCommande === item.value && styles.filterChipTextActive]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.filterTitle, { marginTop: 15 }]}>Ville</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[{ label: 'Toutes', value: '' }, { label: 'Yaoundé', value: 'Yaoundé' }, { label: 'Douala', value: 'Douala' }].map((item) => (
                <TouchableOpacity key={item.value} style={[styles.filterChip, filtreVille === item.value && styles.filterChipActive]} onPress={() => setFiltreVille(item.value)}>
                  <Text style={[styles.filterChipText, filtreVille === item.value && styles.filterChipTextActive]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.filterTitle, { marginTop: 15 }]}>Délai de livraison</Text>
            <TextInput
              style={styles.searchModern}
              placeholder="ex: 24h, 1 semaine, flexible..."
              placeholderTextColor="#94A3B8"
              value={filtreDelai}
              onChangeText={setFiltreDelai}
            />
          </View>
        )}
      </View>

      {/* LOADING */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0a5d68" />
        </View>
      ) : (
        <FlatList
          data={commandesFiltrees}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Aucune commande disponible</Text>
            </View>
          }
          renderItem={({ item }) => {
            const prixReel = Number((item.budgetClient ?? '').toString().replace(/\s/g, '')) || 0;
            const natureReelle = item.natureBien ?? item.nature_bien ?? item.typeBien ?? 'Non précisé';

            return (
              <TouchableOpacity activeOpacity={0.2} style={styles.card}>

                {/* HEADER CARD */}
                <View style={styles.cardTop}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.typeCommande || 'COMMANDE'}</Text>
                  </View>
                  <Text style={styles.dateText}>{formatPublicationDate(item.date)}</Text>
                </View>

                {/* NOM */}
                <Text style={styles.clientName}>{item.nom || 'Client'}</Text>

                {/* BOUTON WHATSAPP */}
                <Pressable
                  style={styles.whatsappBtn}
                  onPress={async () => {
                    if (natureReelle === 'Terrain' || natureReelle === 'Station service') {
                      const numeroExpert = '237653418638';
                      const messageExpert = `NOUVELLE DEMANDE FONCIÈRE\n\nClient : ${item.nom}\nTéléphone : ${item.telephone}\nNature : ${natureReelle}\nBudget : ${prixReel.toLocaleString('fr-FR')} FCFA`;
                      const urlExpert = `https://wa.me/${numeroExpert}?text=${encodeURIComponent(messageExpert)}`;
                      const supported = await Linking.canOpenURL(urlExpert);
                      if (supported) await Linking.openURL(urlExpert);
                    }
                    setTimeout(() => {
                     ouvrirWhatsApp(item.telephone, item.nom, natureReelle, prixReel, item);
                    }, 3000);
                  }}
                >
                  <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/733/733585.png' }} style={styles.whatsappIcon} />
                </Pressable>

                {/* NATURE DU BIEN */}
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Nature du bien :</Text>
                  <Text style={styles.infoValue}>{item.natureBien || '-'}</Text>
                </View>

                {item.standing ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Standing :</Text>
                    <Text style={styles.infoValue}>{item.standing}</Text>
                  </View>
                ) : null}

                {item.boiteVitesse ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Boîte de vitesse :</Text>
                    <Text style={styles.infoValue}>{item.boiteVitesse}</Text>
                  </View>
                ) : null}

                {item.typeMoteur ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Type moteur :</Text>
                    <Text style={styles.infoValue}>{item.typeMoteur}</Text>
                  </View>
                ) : null}

                {item.statutJuridique ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Statut juridique :</Text>
                    <Text style={styles.infoValue}>{item.statutJuridique}</Text>
                  </View>
                ) : null}

                {item.nbSignataires ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Nb signataires max :</Text>
                    <Text style={styles.infoValue}>{item.nbSignataires}</Text>
                  </View>
                ) : null}

                {item.superficie ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Superficie :</Text>
                    <Text style={styles.infoValue}>{item.superficie} m²</Text>
                  </View>
                ) : null}

                {item.reliefTerrain ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Relief du terrain :</Text>
                    <Text style={styles.infoValue}>{item.reliefTerrain}</Text>
                  </View>
                ) : null}

                {/* DÉTAILS */}
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Détails :</Text>
                  <Text style={styles.infoValue}>
                    {item.natureBien === 'Chambre' ? item.sousTypeChambre
                      : item.natureBien === 'Studio' ? item.sousTypeStudio
                      : item.natureBien === 'Appartement' ? item.sousTypeAppart
                      : item.natureBien === 'Maison' ? item.sousTypeMaison
                      : item.natureBien === 'Immeuble' ? item.sousTypeImmeuble
                      : item.natureBien === 'Espace bureau' ? item.sousTypeBureau
                      : item.natureBien === 'École' ? item.sousTypeEcole
                      : item.natureBien === 'Cité' ? item.sousTypeCite
                      : item.natureBien === 'Boutique' ? item.sousTypeBoutique
                      : item.natureBien === 'Fond de commerce' ? item.sousTypeFondCommerce
                      : item.natureBien === 'Conteneur' ? item.piedsConteneur
                      : '-'}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Ville(s) :</Text>
                  <Text style={styles.infoValue}>{item.villeDemandee || '-'}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Budget :</Text>
                  <Text style={styles.priceText}>
                    {item.budgetClient ? Number(item.budgetClient.replace(/\s/g, '')).toLocaleString('fr-FR') + ' FCFA' : '-'}
                  </Text>
                </View>

                {(item.typeCommande === 'LOCATION' || item.typeCommande === 'COLOCATION') && (
                  <>
                    {item.typeTarification && (
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Tarif :</Text>
                        <Text style={styles.infoValue}>{item.typeTarification}</Text>
                      </View>
                    )}
                    {item.avanceLocation && (
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Avance :</Text>
                        <Text style={styles.infoValue}>{item.avanceLocation} mois</Text>
                      </View>
                    )}
                    {item.cautionLocation && (
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Caution :</Text>
                        <Text style={styles.infoValue}>{item.cautionLocation} mois</Text>
                      </View>
                    )}
                  </>
                )}

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Quartier :</Text>
                  <Text style={styles.infoValue}>{item.quartierRecherche || '-'}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Secteur :</Text>
                  <Text style={styles.infoValue}>{item.secteurRecherche || '-'}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Sexe :</Text>
                  <Text style={styles.infoValue}>{item.sexe || '-'}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Statut social :</Text>
                  <Text style={styles.infoValue}>{item.statutSocial || '-'}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Délai de livraison :</Text>
                  <Text style={styles.infoValue}>{item.delaiLivraison || '-'}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Paiement :</Text>
                  <Text style={styles.infoValue}>{item.modePaiement || '-'}</Text>
                </View>

                {item.notes ? (
                  <View style={styles.notesBox}>
                    <Text style={styles.notesTitle}>📝 Notes</Text>
                    <Text style={styles.notesText}>{item.notes}</Text>
                  </View>
                ) : null}

              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FB' },
  header: { backgroundColor: '#0a5d68', paddingTop: 10, paddingBottom: 15, paddingHorizontal: 15, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerSubTitle: { marginTop: 1, fontSize: 16, fontWeight: '600', color: '#d7f0f3' },
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },

  // BADGE RÔLE
  roleBadge: { marginTop: 6, backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  roleBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },

  // ACCÈS REFUSÉ
  accesRefuseContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  accesRefuseIcon: { fontSize: 80, marginBottom: 20 },
  accesRefuseTitre: { fontSize: 24, fontWeight: '900', color: '#0a5d68', marginBottom: 15, textAlign: 'center' },
  accesRefuseTexte: { fontSize: 14, color: '#475569', textAlign: 'center', lineHeight: 22, marginBottom: 10 },
  accesRefuseBtn: { marginTop: 25, backgroundColor: '#25D366', paddingVertical: 16, paddingHorizontal: 30, borderRadius: 16, flexDirection: 'row', alignItems: 'center' },
  accesRefuseBtnText: { color: '#FFF', fontWeight: '800', fontSize: 15 },

  scrollContent: { paddingTop: 5, paddingHorizontal: 15, paddingBottom: 80 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { backgroundColor: '#FFF', padding: 30, borderRadius: 22, alignItems: 'center', marginTop: 20 },
  emptyText: { color: '#64748B', fontSize: 15, fontWeight: '600' },

  card: { backgroundColor: '#FFF', borderRadius: 24, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0', elevation: 3, position: 'relative' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  badge: { backgroundColor: '#E6F4F6', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 30 },
  badgeText: { color: '#0a5d68', fontSize: 11, fontWeight: '800' },
  dateText: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  clientName: { fontSize: 21, fontWeight: '800', color: '#0F172A', marginBottom: 8 },

  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  infoLabel: { color: '#64748B', fontSize: 13, fontWeight: '700', flex: 1 },
  infoValue: { color: '#0F172A', fontSize: 13, fontWeight: '800', flex: 1, textAlign: 'right' },
  priceText: { color: '#0a5d68', fontSize: 15, fontWeight: '900' },

  notesBox: { marginTop: 15, backgroundColor: '#F1F5F9', borderRadius: 14, padding: 12, borderLeftWidth: 4, borderLeftColor: '#0a5d68' },
  notesTitle: { fontSize: 13, fontWeight: '800', color: '#0a5d68', marginBottom: 6 },
  notesText: { color: '#334155', fontSize: 13, lineHeight: 18 },

  whatsappBtn: { position: 'absolute', right: 18, top: 50 },
  whatsappIcon: { width: 30, height: 30 },

  filterToggle: { marginTop: 10, backgroundColor: '#FFFFFF', alignSelf: 'flex-start', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 40 },
  filterToggleText: { color: '#0a5d68', fontWeight: '800', fontSize: 13 },
  filterBox: { marginTop: 12, backgroundColor: 'transparent', padding: 0, borderWidth: 0 },
  filterTitle: { fontSize: 11, fontWeight: '800', color: '#FFFFFF', marginBottom: 10, marginTop: 10 },
  filterChip: { backgroundColor: '#FFF', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16, marginRight: 6, borderWidth: 1, borderColor: '#E2E8F0' },
  filterChipActive: { backgroundColor: '#0a5d68' },
  filterChipText: { color: '#0a5d68', fontWeight: '600', fontSize: 11 },
  filterChipTextActive: { color: '#FFF' },
  searchModern: { backgroundColor: '#FFF', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8, fontSize: 12, color: '#0F172A', borderWidth: 1, borderColor: '#E2E8F0', height: 38 },
});

