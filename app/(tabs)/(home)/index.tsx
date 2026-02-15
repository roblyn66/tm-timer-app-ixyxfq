
import React, { useState, useEffect, useRef } from "react";
import { StyleSheet, View, Text, TouchableOpacity, Platform, Modal, ScrollView } from "react-native";
import { colors } from "@/styles/commonStyles";
import { IconSymbol } from "@/components/IconSymbol";
import * as Haptics from "expo-haptics";
import { Audio } from "expo-av";

export default function HomeScreen() {
  const [seconds, setSeconds] = useState(-60);
  const [isRunning, setIsRunning] = useState(false);
  const [chimeEnabled, setChimeEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasPlayedChime = useRef(false);
  const hasPlayedStartVoice = useRef(false);
  const hasPlayedEndVoice = useRef(false);

  useEffect(() => {
    console.log("Timer state changed - isRunning:", isRunning, "seconds:", seconds);
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  useEffect(() => {
    if (seconds === -60 && isRunning && voiceEnabled && !hasPlayedStartVoice.current) {
      console.log("Playing start voice prompt");
      playVoicePrompt("start");
      hasPlayedStartVoice.current = true;
    }

    if (seconds === 1200 && !hasPlayedChime.current) {
      console.log("20 minutes reached - playing chime");
      if (chimeEnabled) {
        playChime();
      }
      if (voiceEnabled && !hasPlayedEndVoice.current) {
        playVoicePrompt("end");
        hasPlayedEndVoice.current = true;
      }
      hasPlayedChime.current = true;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [seconds, isRunning, chimeEnabled, voiceEnabled]);

  const playChime = async () => {
    try {
      console.log("Attempting to play chime sound");
      const { sound } = await Audio.Sound.createAsync(
        { uri: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3' },
        { shouldPlay: true }
      );
      await sound.playAsync();
    } catch (error) {
      console.error("Error playing chime:", error);
    }
  };

  const playVoicePrompt = async (type: "start" | "end") => {
    console.log("Voice prompt requested:", type);
  };

  const handleStartPause = () => {
    if (isRunning) {
      console.log("User tapped Pause button");
      setIsRunning(false);
    } else {
      console.log("User tapped Start button");
      setIsRunning(true);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleRestart = () => {
    console.log("User tapped Restart button");
    setIsRunning(false);
    setSeconds(-60);
    hasPlayedChime.current = false;
    hasPlayedStartVoice.current = false;
    hasPlayedEndVoice.current = false;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const formatTime = (totalSeconds: number) => {
    const isNegative = totalSeconds < 0;
    const absSeconds = Math.abs(totalSeconds);
    const mins = Math.floor(absSeconds / 60);
    const secs = absSeconds % 60;
    const formattedMins = String(mins).padStart(2, '0');
    const formattedSecs = String(secs).padStart(2, '0');
    const sign = isNegative ? '-' : '';
    return `${sign}${formattedMins}:${formattedSecs}`;
  };

  const getPhaseText = () => {
    if (seconds < 0) {
      return "Sit comfortably. Close your eyes.";
    } else if (seconds >= 0 && seconds < 1200) {
      return "";
    } else {
      return "Meditation complete. Take your time.";
    }
  };

  const timeDisplay = formatTime(seconds);
  const phaseText = getPhaseText();

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.infoButton}
        onPress={() => {
          console.log("User tapped info button");
          setShowInfo(true);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
      >
        <IconSymbol 
          ios_icon_name="info.circle" 
          android_material_icon_name="info" 
          size={28} 
          color={colors.textSecondary} 
        />
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.appTitle}>Transcendental</Text>
        <Text style={styles.appTitle}>Meditation Timer</Text>
      </View>

      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>{timeDisplay}</Text>
        {phaseText ? (
          <Text style={styles.phaseText}>{phaseText}</Text>
        ) : null}
      </View>

      <View style={styles.bottomButtonContainer}>
        <TouchableOpacity style={styles.startPauseButton} onPress={handleStartPause}>
          <IconSymbol 
            ios_icon_name={isRunning ? "pause.fill" : "play.fill"} 
            android_material_icon_name={isRunning ? "pause" : "play-arrow"} 
            size={32} 
            color={colors.text} 
          />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.restartButton} onPress={handleRestart}>
          <IconSymbol 
            ios_icon_name="arrow.clockwise" 
            android_material_icon_name="refresh" 
            size={32} 
            color={colors.text} 
          />
        </TouchableOpacity>
      </View>

      <Modal
        visible={showInfo}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowInfo(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>About</Text>
            <TouchableOpacity 
              onPress={() => {
                console.log("User closed info modal");
                setShowInfo(false);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={styles.closeButton}
            >
              <IconSymbol 
                ios_icon_name="xmark" 
                android_material_icon_name="close" 
                size={24} 
                color={colors.text} 
              />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalContentContainer}>
            <Text style={styles.modalSectionTitle}>Transcendental Meditation</Text>
            <Text style={styles.modalText}>
              Transcendental Meditation is a silent mantra-based meditation technique practiced for 20 minutes twice daily while sitting comfortably with closed eyes.
            </Text>

            <Text style={styles.modalText}>
              Practitioners use a personal mantra given during instruction.
            </Text>

            <Text style={styles.modalText}>
              The technique is effortless. When thoughts arise, the practitioner gently returns to the mantra without control or concentration.
            </Text>

            <Text style={styles.modalSectionTitle}>Benefits</Text>
            <Text style={styles.modalText}>
              Benefits often reported include:
            </Text>
            <Text style={styles.modalBullet}>- Reduced stress</Text>
            <Text style={styles.modalBullet}>- Deep rest</Text>
            <Text style={styles.modalBullet}>- Increased clarity</Text>
            <Text style={styles.modalBullet}>- Improved emotional stability</Text>

            <Text style={styles.modalSectionTitle}>Important</Text>
            <Text style={styles.modalText}>
              This app is designed ONLY for people who have already learned Transcendental Meditation from a certified teacher and have received their personal mantra.
            </Text>

            <Text style={styles.modalText}>
              The app does NOT teach the technique. It does NOT provide a mantra. It is simply a structured timer to support daily practice.
            </Text>

            <Text style={styles.modalSectionTitle}>Settings</Text>
            
            <TouchableOpacity 
              style={styles.settingRow}
              onPress={() => {
                console.log("Toggling chime - current:", chimeEnabled);
                setChimeEnabled(!chimeEnabled);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <Text style={styles.settingText}>Chime at 20:00</Text>
              <View style={[styles.toggle, chimeEnabled && styles.toggleActive]}>
                <View style={[styles.toggleCircle, chimeEnabled && styles.toggleCircleActive]} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.settingRow}
              onPress={() => {
                console.log("Toggling voice - current:", voiceEnabled);
                setVoiceEnabled(!voiceEnabled);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <Text style={styles.settingText}>Voice prompts</Text>
              <View style={[styles.toggle, voiceEnabled && styles.toggleActive]}>
                <View style={[styles.toggleCircle, voiceEnabled && styles.toggleCircleActive]} />
              </View>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'android' ? 48 : 0,
  },
  infoButton: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 68 : 60,
    left: 24,
    padding: 8,
    zIndex: 10,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 20,
    fontWeight: '300',
    color: colors.text,
    letterSpacing: 2,
    textAlign: 'center',
  },
  timerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  timerText: {
    fontSize: 120,
    fontWeight: '200',
    color: colors.text,
    letterSpacing: 8,
    marginBottom: 40,
  },
  phaseText: {
    fontSize: 18,
    fontWeight: '300',
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 28,
  },
  bottomButtonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingBottom: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  startPauseButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.buttonGreen,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.accent,
  },
  restartButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.buttonGreen,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.accent,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.accent,
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: '300',
    color: colors.text,
    letterSpacing: 1,
  },
  closeButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
  },
  modalContentContainer: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  modalSectionTitle: {
    fontSize: 22,
    fontWeight: '400',
    color: colors.text,
    marginTop: 24,
    marginBottom: 12,
    letterSpacing: 1,
  },
  modalText: {
    fontSize: 16,
    fontWeight: '300',
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: 16,
  },
  modalBullet: {
    fontSize: 16,
    fontWeight: '300',
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: 8,
    paddingLeft: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.accent,
  },
  settingText: {
    fontSize: 16,
    fontWeight: '300',
    color: colors.text,
    marginRight: 16,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.secondary,
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: colors.accent,
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.textSecondary,
  },
  toggleCircleActive: {
    backgroundColor: colors.text,
    alignSelf: 'flex-end',
  },
});
