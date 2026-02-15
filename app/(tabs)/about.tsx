
import React from "react";
import { StyleSheet, View, Text, ScrollView, Platform } from "react-native";
import { colors } from "@/styles/commonStyles";

export default function AboutScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>About Transcendental</Text>
        <Text style={styles.title}>Meditation</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What is TM?</Text>
        <Text style={styles.bodyText}>
          Transcendental Meditation is a silent mantra-based meditation technique practiced for 20 minutes twice daily while sitting comfortably with closed eyes.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>The Practice</Text>
        <Text style={styles.bodyText}>
          Practitioners use a personal mantra given during instruction. The technique is effortless. When thoughts arise, the practitioner gently returns to the mantra without control or concentration.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reported Benefits</Text>
        <Text style={styles.bodyText}>
          Benefits often reported include:
        </Text>
        <Text style={styles.bulletText}>• Reduced stress</Text>
        <Text style={styles.bulletText}>• Deep rest</Text>
        <Text style={styles.bulletText}>• Increased clarity</Text>
        <Text style={styles.bulletText}>• Improved emotional stability</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Important Notice</Text>
        <Text style={styles.bodyText}>
          This app does not teach Transcendental Meditation. It does not provide a mantra. It is simply a structured timer to support daily practice.
        </Text>
        <Text style={styles.bodyText}>
          This app is intended only for those who have already learned TM from a certified teacher.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How to Use This Timer</Text>
        <Text style={styles.bodyText}>
          The timer starts at -1:00 (settling phase), counts up to 0:00, then continues to 20:00 for your meditation period. A gentle chime sounds at 20:00 to signal completion.
        </Text>
        <Text style={styles.bodyText}>
          Take your time after the chime. There is no rush to open your eyes.
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Practice with ease. Practice with consistency.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    paddingTop: Platform.OS === 'android' ? 68 : 60,
    paddingHorizontal: 24,
    paddingBottom: 120,
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '300',
    color: colors.text,
    letterSpacing: 2,
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '400',
    color: colors.text,
    marginBottom: 12,
    letterSpacing: 1,
  },
  bodyText: {
    fontSize: 16,
    fontWeight: '300',
    color: colors.textSecondary,
    lineHeight: 26,
    marginBottom: 12,
  },
  bulletText: {
    fontSize: 16,
    fontWeight: '300',
    color: colors.textSecondary,
    lineHeight: 26,
    marginLeft: 8,
  },
  footer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.accent,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    fontWeight: '300',
    color: colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
