import { useState } from 'react';
import { Modal, View, Text, Pressable } from 'react-native';
import { useThemeColor } from '~/src/utils/theme';
import { SAMPLE_CATEGORIES, SampleCategory, getSamples } from '~/src/utils/samples';
import { useBookmarksStore } from '~/src/store/bookmarks';
import * as Haptics from 'expo-haptics';

type Props = { visible: boolean; onClose: () => void };

export function SampleDataModal({ visible, onClose }: Props) {
    const { isDark, bg, text } = useThemeColor();
    const add = useBookmarksStore((s) => s.addBookmark);
    const [selected, setSelected] = useState<SampleCategory>('Mixed');

    const load = () => {
        const items = getSamples(selected);
        for (const s of items) add(s);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onClose();
    };

    return (
        <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' }}>
                <View style={{ backgroundColor: bg, padding: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
                    <View style={{ alignItems: 'center', marginBottom: 12 }}>
                        <View style={{ width: 40, height: 4, borderRadius: 9999, backgroundColor: isDark ? '#334155' : '#cbd5e1' }} />
                    </View>
                    <Text style={{ color: text, fontWeight: '700', marginBottom: 12, fontSize: 16 }}>Load Sample Bookmarks</Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 }}>
                        {SAMPLE_CATEGORIES.map((c) => (
                            <Pressable key={c} onPress={() => { Haptics.selectionAsync(); setSelected(c); }} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9999, backgroundColor: selected === c ? (isDark ? '#1e40af' : '#bfdbfe') : (isDark ? '#0f172a' : '#eef2f7'), marginRight: 8, marginBottom: 8 }}>
                                <Text style={{ color: isDark ? '#e5e7eb' : '#0f172a', fontSize: 12, fontWeight: '600' }}>{c}</Text>
                            </Pressable>
                        ))}
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Pressable onPress={onClose} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: isDark ? '#0f172a' : '#e2e8f0', marginRight: 8, alignItems: 'center' }}>
                            <Text style={{ color: text, fontWeight: '700' }}>Cancel</Text>
                        </Pressable>
                        <Pressable onPress={load} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: isDark ? '#1e40af' : '#2563eb', alignItems: 'center' }}>
                            <Text style={{ color: '#fff', fontWeight: '700' }}>Load {selected}</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}


