import { ScrollView, StyleSheet } from 'react-native';

import { ProfileCard } from '@/features/profile/ProfileCard';
import { spacing } from '@/shared/theme/typography';

export default function ProfileRoute() {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ProfileCard />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
});
