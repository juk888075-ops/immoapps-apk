import React, { useState, useCallback } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, SafeAreaView, 
  TouchableOpacity, FlatList, TextInput, Image, Dimensions 
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const SOUS_SERVICES: { [key: string]: string[] } = {
  'Géomètre': ['Bornage', 'Lotissement', 'Immatriculation', 'Levé topo'],
  'Notaire': ['Vente directe', 'Mutation', 'Succession', 'Certificat'],
  'Financier': ['Duplicatum', 'Immatriculation', 'Lotissement', 'Ouverture des routes', 'Mutation par décès', 'Rattachement'],
  'Tous': []
};

export default function ExpertDashboard() {
  const router = useRouter();
  
  const [recherche, setRecherche] = useState('');
  const [expertiseFiltre, setExpertiseFiltre] = useState('Tous');
  const [serviceFiltre, setServiceFiltre] = useState('Tous');
  const [listeExperts, setListeExperts] = useState<any[]>([]);
  const [monVendeurId, setMonVendeurId] = useState('');
  const [isExpert, setIsExpert] = useState(false); // État pour masquer le bureau

  useFocusEffect(
    useCallback(() => {
      const chargerDonnees = async () => {
        try {
          // 1. Vérification de l'identité pour l'affichage du Bureau
          const id = await AsyncStorage.getItem('mon_id_expert');
          if (id) {
            setMonVendeurId(id.substring(0, 10)); 
            setIsExpert(true); // C'est un expert, on montre le bouton
          } else {
            setIsExpert(false); // Acheteur lambda, on cache le bouton
          }

          // 2. Chargement de la liste publique
          const stored = await AsyncStorage.getItem('liste_annonces');
          if (stored) {
            const data = JSON.parse(stored);
            const experts = data.filter((i: any) => i.typeVendeur === 'Expert' || i.typeVendeur === 'Expert foncier');
            setListeExperts(experts);
          }
        } catch (e) {
          console.error("Erreur de rafraîchissement Dashboard:", e);
        }
      };
      chargerDonnees();
    }, [])
  );

  const expertsFiltres = listeExperts.filter(item => {
    const cabinet = item.cabinet ? item.cabinet.toLowerCase() : "";
    const ville = item.villeAnnonce ? item.villeAnnonce.toLowerCase() : "";
    const quartier = item.quartier ? item.quartier.toLowerCase() : "";
    const rechercheClean = recherche.toLowerCase();

    const matchRecherche = cabinet.includes(rechercheClean) || ville.includes(rechercheClean) || quartier.includes(rechercheClean);
    
    let expertisesArray: string[] = [];
    try {
        if (typeof item.typesExpert === 'string') {
            expertisesArray = JSON.parse(item.typesExpert);
        } else if (Array.isArray(item.typesExpert)) {
            expertisesArray = item.typesExpert;
        }
    } catch (e) { expertisesArray = []; }

    let servicesArray: string[] = [];
    try {
      servicesArray = item.servicesSelectionnes ? JSON.parse(item.servicesSelectionnes) : [];
    } catch (e) { servicesArray = []; }

    const matchExpertise = expertiseFiltre === 'Tous' || expertisesArray.includes(expertiseFiltre);
    const matchService = serviceFiltre === 'Tous' || servicesArray.includes(serviceFiltre);
    
    return matchRecherche && matchExpertise && matchService;
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER AVEC PROTECTION DU BUREAU */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialCommunityIcons name="arrow-left" size={26} color="#0a5d68" />
        </TouchableOpacity>
        
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.headerTitle}>Place de Marché</Text>
          {isExpert && monVendeurId ? (
            <Text style={styles.idBadge}>ID: {monVendeurId}</Text>
          ) : null}
        </View>

        {/* Le bouton Bureau ne s'affiche QUE pour l'expert */}
        {isExpert ? (
          <TouchableOpacity style={styles.bureauBtn} onPress={() => router.push('/mon_espace_expert')}>
             <MaterialCommunityIcons name="shield-account" size={28} color="#0a5d68" />
             <Text style={styles.bureauLabel}>Mon Bureau</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} /> // Espace vide pour garder le titre centré
        )}
      </View>

      <View style={styles.searchBox}>
        <View style={styles.inputWrapper}>
          <MaterialCommunityIcons name="magnify" size={20} color="#94a3b8" />
          <TextInput 
            style={styles.input}
            placeholder="Nom, Ville ou Quartier..."
            value={recherche}
            onChangeText={setRecherche}
          />
        </View>
      </View>

      {/* FILTRES MÉTIERS */}
      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15 }}>
          {['Tous', 'Géomètre', 'Notaire', 'Financier'].map((f) => (
            <TouchableOpacity 
              key={f}
              onPress={() => {
                setExpertiseFiltre(f);
                setServiceFiltre('Tous');
              }}
              style={[styles.filterChip, expertiseFiltre === f && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, expertiseFiltre === f && { color: '#FFF' }]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* SOUS-SERVICES */}
      {expertiseFiltre !== 'Tous' && (
        <View style={styles.subFilterSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15 }}>
            <TouchableOpacity 
              onPress={() => setServiceFiltre('Tous')}
              style={[styles.miniChip, serviceFiltre === 'Tous' && styles.miniChipActive]}
            >
              <Text style={[styles.miniChipText, serviceFiltre === 'Tous' && { color: '#FFF' }]}>Tout voir</Text>
            </TouchableOpacity>

            {SOUS_SERVICES[expertiseFiltre]?.map((s) => (
              <TouchableOpacity 
                key={s}
                onPress={() => setServiceFiltre(s)}
                style={[styles.miniChip, serviceFiltre === s && styles.miniChipActive]}
              >
                <Text style={[styles.miniChipText, serviceFiltre === s && { color: '#FFF' }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.resultsCountContainer}>
        <MaterialCommunityIcons name="finance" size={18} color="#0a5d68" />
        <Text style={styles.resultsCountText}>
          {expertsFiltres.length} {expertiseFiltre === 'Tous' ? 'experts' : expertiseFiltre + '(s)'} disponible(s)
        </Text>
        <View style={styles.onlineDot} />
      </View>

      <FlatList
        data={expertsFiltres}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        contentContainerStyle={{ padding: 15 }}
        renderItem={({ item }) => {
          let expertises: string[] = [];
          try {
            expertises = typeof item.typesExpert === 'string' ? JSON.parse(item.typesExpert) : item.typesExpert;
          } catch(e) { expertises = []; }

          let services: string[] = [];
          try {
            services = item.servicesSelectionnes ? JSON.parse(item.servicesSelectionnes) : [];
          } catch(e) { services = []; }

          return (
            <TouchableOpacity 
              style={styles.card}
              onPress={() => router.push({ pathname: '/expert_details', params: { id: item.id } })}
            >
              <Image 
                source={{ uri: item.image || 'https://via.placeholder.com/150' }} 
                style={styles.cardImg} 
              />
              <View style={styles.cardContent}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardCabinet} numberOfLines={1}>{item.cabinet}</Text>
                  <View style={styles.badgeCertifPetit}>
                    <Text style={styles.badgeCertifTexte}>{item.vendeurId || 'AGRÉÉ'}</Text>
                  </View>
                </View>
                
                <View style={styles.expertiseRow}>
                  {expertises.map((exp, i) => (
                    <View key={i} style={styles.miniBadge}>
                      <Text style={styles.miniBadgeText}>{exp}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.cardLoc}>📍 {item.villeAnnonce}{item.quartier ? ` - ${item.quartier}` : ''}</Text>
                
                {services.length > 0 && (
                  <Text style={styles.servicesAide} numberOfLines={1}>
                    💼 {services.join(', ')}
                  </Text>
                )}

                <View style={styles.cardFooter}>
                  <Text style={styles.cardExp}>{item.experience || 0} ans d'exp.</Text>
                  <TouchableOpacity 
                    style={styles.btnAction}
                    onPress={() => router.push({ pathname: '/expert_details', params: { id: item.id } })}
                  >
                    <Text style={styles.btnText}>Consulter</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucun expert trouvé.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#0a5d68' },
  idBadge: { fontSize: 9, color: '#64748b', fontWeight: '600' },
  bureauBtn: { alignItems: 'center', justifyContent: 'center' },
  bureauLabel: { fontSize: 8, color: '#0a5d68', fontWeight: 'bold', marginTop: -2 },
  searchBox: { padding: 15, backgroundColor: '#FFF' },
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#F1F5F9', 
    paddingHorizontal: 12, 
    borderRadius: 10, 
    height: 45 
  },
  input: { flex: 1, marginLeft: 10, fontSize: 14 },
  filterSection: { backgroundColor: '#FFF', paddingVertical: 10 },
  subFilterSection: { backgroundColor: '#F0FDFA', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  filterChip: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F1F5F9', marginRight: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  filterChipActive: { backgroundColor: '#0a5d68', borderColor: '#0a5d68' },
  filterText: { fontSize: 12, fontWeight: 'bold', color: '#64748b' },
  miniChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#FFF', marginRight: 8, borderWidth: 1, borderColor: '#B2DFDB' },
  miniChipActive: { backgroundColor: '#0a5d68', borderColor: '#0a5d68' },
  miniChipText: { fontSize: 11, color: '#0a5d68', fontWeight: 'bold' },
  card: { backgroundColor: '#FFF', borderRadius: 15, marginBottom: 15, flexDirection: 'row', padding: 12, elevation: 3 },
  cardImg: { width: 90, height: 110, borderRadius: 12 },
  cardContent: { flex: 1, marginLeft: 15, justifyContent: 'space-between' },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardCabinet: { fontSize: 16, fontWeight: '800', color: '#1e293b', flex: 1 },
  badgeCertifPetit: { backgroundColor: '#e0f2f1', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 0.5, borderColor: '#0a5d68' },
  badgeCertifTexte: { color: '#0a5d68', fontSize: 8, fontWeight: 'bold' },
  expertiseRow: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 4 },
  miniBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginRight: 4, marginBottom: 2 },
  miniBadgeText: { fontSize: 9, color: '#0a5d68', fontWeight: 'bold' },
  cardLoc: { fontSize: 12, color: '#64748b', fontWeight: '600' },
  servicesAide: { fontSize: 10, color: '#0d9488', fontStyle: 'italic', marginTop: 2 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  cardExp: { fontSize: 11, fontWeight: 'bold', color: '#475569' },
  btnAction: { backgroundColor: '#0a5d68', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8 },
  btnText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyText: { textAlign: 'center', color: '#94a3b8', fontSize: 14 },
  resultsCountContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 15, paddingVertical: 8 },
  resultsCountText: { fontSize: 12, color: '#0a5d68', fontWeight: '600' },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10b981', marginLeft: 6 }
});