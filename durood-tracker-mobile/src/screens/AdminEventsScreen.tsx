import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, TextInput, Modal, ActivityIndicator, Switch, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '@/components/ui/GlassCard';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from 'react-i18next';
import { API_BASE_URL } from '@/constants/config';
import { Button } from '@/components/ui/Button';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';

interface Event {
  id: string;
  title: string;
  description: string;
  banner_image: string;
  event_date: string;
  start_time: string;
  end_time: string;
  venue: string;
  organizer: string;
  contact_number: string;
  is_published: boolean;
  status: string;
  submission_count?: number;
  attendance_count?: number;
}

interface Attendee {
  id: string;
  name: string;
  phone: string;
  city: string;
  members: number;
  transport_required: boolean;
  accommodation_required: boolean;
  feedback: string | null;
  created_at: string;
}

export function AdminEventsScreen() {
  const { t } = useTranslation();
  const token = useAuthStore((s) => s.token);
  const baseUrl = API_BASE_URL.replace(/\/$/, '');

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [isModalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    banner_image: '',
    event_date: '',
    start_time: '',
    end_time: '',
    venue: '',
    organizer: '',
    contact_number: '',
    is_published: true,
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  // Attendance modal state
  const [attendanceModal, setAttendanceModal] = useState(false);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceEvent, setAttendanceEvent] = useState<Event | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [attendanceTotals, setAttendanceTotals] = useState({ submissions: 0, headcount: 0 });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/api/admin/events`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setEvents(data.data);
      } else {
        Alert.alert('Error', data.error || 'Failed to load events');
      }
    } catch (err) {
      Alert.alert('Error', 'Connection error');
    } finally {
      setLoading(false);
    }
  };

  const openAttendance = async (evt: Event) => {
    setAttendanceEvent(evt);
    setAttendanceModal(true);
    setAttendanceLoading(true);
    try {
      const res = await fetch(`${baseUrl}/api/admin/events/${evt.id}/attendance`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        const d = data.data || data;
        setAttendees(d.attendance || []);
        setAttendanceTotals({
          submissions: d.individualSubmissions || 0,
          headcount: d.totalAttendees || 0,
        });
      }
    } catch {
      Alert.alert('Error', 'Failed to load attendance data');
    } finally {
      setAttendanceLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      title: '', description: '', banner_image: '',
      event_date: new Date().toISOString().split('T')[0],
      start_time: '14:00', end_time: '16:00',
      venue: '', organizer: '', contact_number: '', is_published: true
    });
    setModalVisible(true);
  };

  const openEditModal = (evt: Event) => {
    setEditingId(evt.id);
    setFormData({
      title: evt.title || '',
      description: evt.description || '',
      banner_image: evt.banner_image || '',
      event_date: evt.event_date ? new Date(evt.event_date).toISOString().split('T')[0] : '',
      start_time: evt.start_time || '',
      end_time: evt.end_time || '',
      venue: evt.venue || '',
      organizer: evt.organizer || '',
      contact_number: evt.contact_number || '',
      is_published: evt.is_published,
    });
    setModalVisible(true);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64Img = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setFormData(prev => ({ ...prev, banner_image: base64Img }));
    }
  };

  const handleSave = async () => {
    if (!formData.title || !formData.event_date) {
      Alert.alert('Validation Error', 'Title and Event Date are required.');
      return;
    }

    setSaving(true);
    try {
      const url = editingId 
        ? `${baseUrl}/api/admin/events?id=${editingId}` 
        : `${baseUrl}/api/admin/events`;
      
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (data.success) {
        Alert.alert('Success', `Event ${editingId ? 'updated' : 'created'} successfully!`);
        setModalVisible(false);
        fetchEvents();
      } else {
        Alert.alert('Error', data.error || 'Failed to save event');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error while saving event.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Event', 'Are you sure you want to delete this event?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          const res = await fetch(`${baseUrl}/api/admin/events?id=${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const data = await res.json();
          if (data.success) fetchEvents();
          else Alert.alert('Error', data.error);
        } catch {
          Alert.alert('Error', 'Failed to delete event');
        }
      }}
    ]);
  };

  return (
    <LinearGradient colors={[Colors.background, '#f5f0e8', Colors.background]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View style={{ flex: 1 }}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Events ({events.length})</Text>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={Colors.emerald} style={{ marginTop: 50 }} />
          ) : (
            <ScrollView contentContainerStyle={styles.listContainer}>
              {events.length === 0 ? (
                <Text style={styles.emptyText}>{t('events_no_found', 'No Events Found')}</Text>
              ) : (
                events.map((evt) => (
                  <GlassCard key={evt.id} style={styles.eventCard}>
                    <View style={styles.eventHeader}>
                      <Text style={styles.eventTitle}>{evt.title}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: evt.is_published ? Colors.emerald100 : '#fee2e2' }]}>
                        <Text style={[styles.statusText, { color: evt.is_published ? Colors.emerald800 : '#991b1b' }]}>
                          {evt.is_published ? 'Published' : 'Draft'}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.eventDetails}>
                      <Text style={styles.detailText}><Ionicons name="calendar" size={12} /> {new Date(evt.event_date).toLocaleDateString()}</Text>
                      <Text style={styles.detailText}><Ionicons name="time" size={12} /> {evt.start_time} - {evt.end_time}</Text>
                      <Text style={styles.detailText}><Ionicons name="location" size={12} /> {evt.venue || t('no_venue', 'No venue')}</Text>
                    </View>

                    {/* Attendance Badge */}
                    {(evt.submission_count != null && evt.submission_count > 0) && (
                      <View style={styles.attendanceBadgeRow}>
                        <View style={styles.attendanceBadge}>
                          <Ionicons name="people" size={14} color={Colors.emerald700} />
                          <Text style={styles.attendanceBadgeText}>
                            {evt.submission_count} registrations • {evt.attendance_count || 0} people
                          </Text>
                        </View>
                      </View>
                    )}

                    <View style={styles.actionRow}>
                      <TouchableOpacity style={styles.viewAttBtn} onPress={() => openAttendance(evt)}>
                        <Ionicons name="people" size={16} color="#2563eb" />
                        <Text style={styles.viewAttBtnText}>Attendance</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(evt)}>
                        <Ionicons name="pencil" size={16} color={Colors.emerald700} />
                        <Text style={styles.editBtnText}>{t('edit', 'Edit')}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(evt.id)}>
                        <Ionicons name="trash" size={16} color="#dc2626" />
                        <Text style={styles.deleteBtnText}>{t('delete', 'Delete')}</Text>
                      </TouchableOpacity>
                    </View>
                  </GlassCard>
                ))
              )}
            </ScrollView>
          )}

          {/* Floating Action Button - absolutely positioned inside the flex View */}
          <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
            <Ionicons name="add" size={28} color="white" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Create / Edit Modal - Centered Form Card */}
      <Modal visible={isModalVisible} animationType="fade" transparent={true} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalContentCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingId ? 'Edit Event' : 'Create Event'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={Colors.slate600} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScrollContent}>
              <View style={styles.modalForm}>
                {/* Row 1: Title (full width) */}
                <View style={styles.formRow}>
                  <Text style={styles.label}>Event Title *</Text>
                  <TextInput style={styles.input} value={formData.title} onChangeText={t => setFormData({...formData, title: t})} placeholder="e.g. Weekly Milad" />
                </View>

                {/* Row 2: Date | Venue */}
                <View style={styles.twoCol}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Date *</Text>
                    <TouchableOpacity style={styles.datePickerBtn} onPress={() => setShowDatePicker(true)}>
                      <Text style={styles.datePickerText}>{formData.event_date || 'Select'}</Text>
                      <Ionicons name="calendar-outline" size={14} color={Colors.slate500} />
                    </TouchableOpacity>
                    {showDatePicker && (
                      <DateTimePicker
                        value={formData.event_date ? new Date(formData.event_date) : new Date()}
                        mode="date" display="default"
                        accentColor={Colors.emerald}
                        textColor={Colors.slate800}
                        onChange={(event, selectedDate) => {
                          setShowDatePicker(false);
                          if (selectedDate) setFormData({...formData, event_date: selectedDate.toISOString().split('T')[0]});
                        }}
                      />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Venue</Text>
                    <TextInput style={styles.input} value={formData.venue} onChangeText={t => setFormData({...formData, venue: t})} placeholder="Location" />
                  </View>
                </View>

                {/* Row 3: Start Time | End Time */}
                <View style={styles.twoCol}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Start Time</Text>
                    <TouchableOpacity style={styles.datePickerBtn} onPress={() => setShowStartTimePicker(true)}>
                      <Text style={styles.datePickerText}>{formData.start_time || '14:00'}</Text>
                      <Ionicons name="time-outline" size={14} color={Colors.slate500} />
                    </TouchableOpacity>
                    {showStartTimePicker && (
                      <DateTimePicker
                        value={new Date(`2026-01-01T${formData.start_time || '14:00'}:00`)}
                        mode="time" is24Hour={true} display="default"
                        accentColor={Colors.emerald}
                        textColor={Colors.slate800}
                        onChange={(event, selectedDate) => {
                          setShowStartTimePicker(false);
                          if (selectedDate) setFormData({...formData, start_time: selectedDate.toTimeString().split(' ')[0].substring(0, 5)});
                        }}
                      />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>End Time</Text>
                    <TouchableOpacity style={styles.datePickerBtn} onPress={() => setShowEndTimePicker(true)}>
                      <Text style={styles.datePickerText}>{formData.end_time || '16:00'}</Text>
                      <Ionicons name="time-outline" size={14} color={Colors.slate500} />
                    </TouchableOpacity>
                    {showEndTimePicker && (
                      <DateTimePicker
                        value={new Date(`2026-01-01T${formData.end_time || '16:00'}:00`)}
                        mode="time" is24Hour={true} display="default"
                        accentColor={Colors.emerald}
                        textColor={Colors.slate800}
                        onChange={(event, selectedDate) => {
                          setShowEndTimePicker(false);
                          if (selectedDate) setFormData({...formData, end_time: selectedDate.toTimeString().split(' ')[0].substring(0, 5)});
                        }}
                      />
                    )}
                  </View>
                </View>

                {/* Row 4: Organizer | Contact */}
                <View style={styles.twoCol}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Organizer</Text>
                    <TextInput style={styles.input} value={formData.organizer} onChangeText={t => setFormData({...formData, organizer: t})} placeholder="Name" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Contact No</Text>
                    <TextInput style={styles.input} value={formData.contact_number} onChangeText={t => setFormData({...formData, contact_number: t})} placeholder="Phone" keyboardType="phone-pad" />
                  </View>
                </View>

                {/* Row 5: Banner Image + Description */}
                <View style={styles.twoCol}>
                  <TouchableOpacity style={[styles.imagePickerBtn, { flex: 1 }]} onPress={pickImage}>
                    <Ionicons name="image-outline" size={16} color={Colors.emerald600} />
                    <Text style={styles.imagePickerText}>{formData.banner_image ? 'Change Image' : 'Add Banner'}</Text>
                  </TouchableOpacity>
                  {formData.banner_image ? (
                    <Image source={{ uri: formData.banner_image }} style={styles.imagePreview} />
                  ) : null}
                </View>

                {/* Row 6: Description */}
                <View style={styles.formRow}>
                  <Text style={styles.label}>Description</Text>
                  <TextInput
                    style={[styles.input, { height: 60, textAlignVertical: 'top' }]}
                    multiline
                    value={formData.description}
                    onChangeText={t => setFormData({...formData, description: t})}
                    placeholder="Event details..."
                  />
                </View>

                {/* Row 7: Publish switch + Save button */}
                <View style={styles.bottomRow}>
                  <View style={styles.switchRow}>
                    <Text style={styles.switchLabel}>Publish</Text>
                    <Switch
                      value={formData.is_published}
                      onValueChange={v => setFormData({...formData, is_published: v})}
                      trackColor={{ true: Colors.emerald }}
                    />
                  </View>
                  <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                    <Ionicons name={saving ? 'hourglass' : 'checkmark-circle'} size={18} color="white" />
                    <Text style={styles.saveBtnText}>{saving ? 'Saving...' : (editingId ? 'Update' : 'Create')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </GlassCard>
        </View>
      </Modal>

      {/* Attendance Modal */}
      <Modal visible={attendanceModal} animationType="slide" transparent={true} onRequestClose={() => setAttendanceModal(false)}>
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.attendanceModalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Attendance</Text>
                {attendanceEvent && (
                  <Text style={styles.attendanceSubtitle} numberOfLines={1}>{attendanceEvent.title}</Text>
                )}
              </View>
              <TouchableOpacity onPress={() => setAttendanceModal(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={Colors.slate600} />
              </TouchableOpacity>
            </View>

            {attendanceLoading ? (
              <View style={styles.attendanceLoadingBox}>
                <ActivityIndicator size="large" color={Colors.emerald} />
                <Text style={styles.attendanceLoadingText}>Loading attendance...</Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                {/* Summary Cards */}
                <View style={styles.attendanceSummaryRow}>
                  <View style={styles.summaryCard}>
                    <Text style={styles.summaryLabel}>Registrations</Text>
                    <Text style={styles.summaryValue}>{attendanceTotals.submissions}</Text>
                  </View>
                  <View style={styles.summaryCard}>
                    <Text style={styles.summaryLabel}>Total People</Text>
                    <Text style={styles.summaryValue}>{attendanceTotals.headcount}</Text>
                  </View>
                </View>

                {/* Attendee List */}
                {attendees.length === 0 ? (
                  <View style={styles.noAttendanceBox}>
                    <Ionicons name="people-outline" size={36} color={Colors.slate300} />
                    <Text style={styles.noAttendanceText}>No attendance recorded yet</Text>
                  </View>
                ) : (
                  <View style={styles.attendeeList}>
                    {attendees.map((att, idx) => (
                      <View key={att.id} style={styles.attendeeRow}>
                        <View style={styles.attendeeCardHeader}>
                          <View style={styles.attendeeIndex}>
                            <Text style={styles.attendeeIndexText}>{idx + 1}</Text>
                          </View>
                          <View style={styles.attendeeMainInfo}>
                            <Text style={styles.attendeeName}>{att.name}</Text>
                            <View style={styles.attendeeMetaRow}>
                              <Ionicons name="call-outline" size={12} color={Colors.slate500} />
                              <Text style={styles.attendeeMetaText}>{att.phone}</Text>
                              <Text style={styles.metaDot}>•</Text>
                              <Ionicons name="location-outline" size={12} color={Colors.slate500} />
                              <Text style={styles.attendeeMetaText}>{att.city}</Text>
                            </View>
                          </View>
                        </View>

                        <View style={styles.attendeeBadgesRow}>
                          <View style={styles.attendeeBadge}>
                            <Ionicons name="people" size={14} color={Colors.emerald} />
                            <Text style={styles.badgeText}>{att.members} {att.members === 1 ? 'Person' : 'People'}</Text>
                          </View>
                          {att.transport_required && (
                            <View style={[styles.attendeeBadge, { backgroundColor: '#e0f2fe' }]}>
                              <Ionicons name="bus" size={14} color="#0284c7" />
                              <Text style={[styles.badgeText, { color: '#0284c7' }]}>Transport</Text>
                            </View>
                          )}
                          {att.accommodation_required && (
                            <View style={[styles.attendeeBadge, { backgroundColor: '#fef3c7' }]}>
                              <Ionicons name="bed" size={14} color="#d97706" />
                              <Text style={[styles.badgeText, { color: '#d97706' }]}>Stay</Text>
                            </View>
                          )}
                        </View>

                        {att.feedback ? (
                          <View style={styles.feedbackBox}>
                            <Ionicons name="chatbubble-ellipses-outline" size={14} color={Colors.slate400} />
                            <Text style={styles.attendeeFeedback}>"{att.feedback}"</Text>
                          </View>
                        ) : null}
                        
                        <Text style={styles.registeredDate}>Registered: {att.created_at}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </ScrollView>
            )}
          </GlassCard>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.primaryDark },
  fab: { position: 'absolute', bottom: 16, right: 16, width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.emerald, justifyContent: 'center', alignItems: 'center', shadowColor: Colors.emeraldDark, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6, zIndex: 100 },
  listContainer: { padding: 16, gap: 16, paddingBottom: 40 },
  emptyText: { textAlign: 'center', color: Colors.slate500, marginTop: 40, fontSize: 16 },
  eventCard: { padding: 18, borderRadius: 16 },
  eventHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  eventTitle: { fontSize: 18, fontWeight: '800', color: Colors.primaryDark, flex: 1, marginRight: 8 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  eventDetails: { marginBottom: 18, gap: 6 },
  detailText: { fontSize: 13, color: Colors.slate600, fontWeight: '600' },
  actionRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.06)', paddingTop: 14 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: Colors.emerald50, borderRadius: 8 },
  editBtnText: { fontSize: 13, fontWeight: '700', color: Colors.emerald700 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fef2f2', borderRadius: 8 },
  deleteBtnText: { fontSize: 13, fontWeight: '700', color: '#dc2626' },
  viewAttBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#eff6ff', borderRadius: 8 },
  viewAttBtnText: { fontSize: 13, fontWeight: '700', color: '#2563eb' },
  attendanceBadgeRow: { marginBottom: 12 },
  attendanceBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.emerald50, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, alignSelf: 'flex-start' },
  attendanceBadgeText: { fontSize: 12, fontWeight: '700', color: Colors.emerald700 },
  attendanceModalCard: { width: '95%', maxHeight: '85%', backgroundColor: 'white', borderRadius: 24, overflow: 'hidden', padding: 2 },
  attendanceSubtitle: { fontSize: 12, fontWeight: '600', color: Colors.slate500, marginTop: 2 },
  attendanceLoadingBox: { paddingVertical: 60, alignItems: 'center', gap: 12 },
  attendanceLoadingText: { fontSize: 13, fontWeight: '600', color: Colors.slate500 },
  attendanceSummaryRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  summaryCard: { flex: 1, backgroundColor: Colors.emerald50, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(5,150,105,0.1)' },
  summaryLabel: { fontSize: 10, fontWeight: '800', color: Colors.slate500, textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryValue: { fontSize: 28, fontWeight: '900', color: Colors.primaryDark, marginTop: 2 },
  noAttendanceBox: { paddingVertical: 40, alignItems: 'center', gap: 8 },
  noAttendanceText: { fontSize: 14, fontWeight: '600', color: Colors.slate400 },
  attendeeList: { paddingHorizontal: 16, gap: 8, paddingTop: 8 },
  attendeeRow: { backgroundColor: '#f8fafc', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#f1f5f9', gap: 12 },
  attendeeCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  attendeeIndex: { width: 32, height: 32, borderRadius: 10, backgroundColor: Colors.emerald50, justifyContent: 'center', alignItems: 'center' },
  attendeeIndexText: { fontSize: 13, fontWeight: '800', color: Colors.emerald700 },
  attendeeMainInfo: { flex: 1, gap: 4 },
  attendeeName: { fontSize: 16, fontWeight: '800', color: Colors.primaryDark },
  attendeeMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  attendeeMetaText: { fontSize: 13, fontWeight: '600', color: Colors.slate500 },
  metaDot: { fontSize: 12, color: Colors.slate400, marginHorizontal: 2 },
  attendeeBadgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  attendeeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.emerald50, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  badgeText: { fontSize: 12, fontWeight: '700', color: Colors.emerald700 },
  feedbackBox: { flexDirection: 'row', gap: 8, backgroundColor: 'white', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  attendeeFeedback: { fontSize: 13, fontWeight: '500', color: Colors.slate600, fontStyle: 'italic', flex: 1 },
  registeredDate: { fontSize: 11, fontWeight: '500', color: Colors.slate400, textAlign: 'right' },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  modalContentCard: { width: '95%', maxHeight: '82%', backgroundColor: 'white', borderRadius: 24, overflow: 'hidden', padding: 2 },
  modalScrollContent: { flexGrow: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', backgroundColor: 'white' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: Colors.primaryDark },
  closeBtn: { padding: 4 },
  modalForm: { padding: 16, gap: 10, flex: 1 },
  formRow: { gap: 2 },
  twoCol: { flexDirection: 'row', gap: 8 },
  bottomRow: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 4 },
  label: { fontSize: 11, fontWeight: '800', color: Colors.slate700, marginBottom: 3, textTransform: 'uppercase' },
  input: { backgroundColor: 'white', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, fontSize: 13, color: Colors.primaryDark, fontWeight: '500' },
  datePickerBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
  datePickerText: { fontSize: 13, color: Colors.primaryDark, fontWeight: '500' },
  imagePickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  imagePickerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: 'rgba(5,150,105,0.08)', borderWidth: 1, borderColor: 'rgba(5,150,105,0.2)', paddingVertical: 8, borderRadius: 8 },
  imagePickerText: { color: Colors.emerald700, fontWeight: '700', fontSize: 12 },
  imagePreview: { width: 56, height: 40, borderRadius: 6, borderWidth: 1, borderColor: '#e2e8f0' },
  switchRow: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  switchLabel: { fontSize: 12, fontWeight: '800', color: Colors.primaryDark },
  saveBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.emerald, paddingVertical: 12, borderRadius: 10, gap: 8 },
  saveBtnText: { color: 'white', fontWeight: '800', fontSize: 14 },
});
