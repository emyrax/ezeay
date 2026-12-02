import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AgentToolsSheet from "../../../component/coach/AgentToolsSheet";
import ChatHistorySheet from "../../../component/coach/ChatHistorySheet";
import CoachChatMenuSheet from "../../../component/coach/CoachChatMenuSheet";
import CoachHeader from "../../../component/coach/CoachHeader";
import CoachInputDock from "../../../component/coach/CoachInputDock";
import CoachMascot from "../../../component/coach/CoachMascot";
import CoachModelPickerSheet from "../../../component/coach/CoachModelPickerSheet";
import CoachPhotoSheet from "../../../component/coach/CoachPhotoSheet";
import CoachScreen from "../../../component/coach/CoachScreen";
import SuggestPromptsSheet from "../../../component/coach/SuggestPromptsSheet";
import { MobileBadge3DIcon } from "../../../component/ui3d/Mobile3DSvg";
import { coachColors, coachFont } from "../../../constants/coachTheme";
import { useAuth } from "../../../contexts/AuthContext";
import { useCoachAttachments } from "../../../hooks/useCoachAttachments";
import { friendlyError } from "../../../lib/api";
import {
  memoryFileLabel,
  pickMemoryFile,
  pickMemoryImage,
} from "../../../lib/agent/memoryFiles";
import { getModelOption } from "../../../lib/providers/modelRegistry";
import { useModelStore } from "../../../store/modelStore";

const SUGGESTIONS = [
  "Help me write",
  "Learn about",
  "Analyze Image",
  "Build a 7-day study plan",
];

export default function AgentIdleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getToken } = useAuth();
  const selectedModel = useModelStore((state) => state.selectedModel);
  const setSelectedModel = useModelStore((state) => state.setSelectedModel);
  const modelLabel = getModelOption(selectedModel)?.label ?? "GPT-4o";
  const attachments = useCoachAttachments();
  const [input, setInput] = useState("");
  const [menuVisible, setMenuVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [connectorsVisible, setConnectorsVisible] = useState(false);
  const [suggestionsVisible, setSuggestionsVisible] = useState(false);
  const [modelPickerVisible, setModelPickerVisible] = useState(false);
  const [photoVisible, setPhotoVisible] = useState(false);
  const [pickError, setPickError] = useState<string | null>(null);

  const openChat = (prompt?: string, memoryIds = attachments.ids) => {
    const text = prompt?.trim() ?? input.trim();
    router.push({
      pathname: "/coach/chat",
      params: {
        ...(text ? { prompt: text } : {}),
        ...(memoryIds.length
          ? { memoryIds: JSON.stringify(memoryIds) }
          : {}),
      },
    } as never);
  };

  const startChat = () => openChat();

  const pickFile = async () => {
    try {
      setPickError(null);
      const file = await pickMemoryFile();
      if (file) await attachments.upload(file, "file");
    } catch (err) {
      setPickError(friendlyError(err, "Could not attach that file."));
    }
  };

  const pickPhoto = async (source: "camera" | "gallery") => {
    setPhotoVisible(false);
    setPickError(null);
    try {
      const file = await pickMemoryImage(source);
      if (file) await attachments.upload(file, "photo");
    } catch (err) {
      setPickError(friendlyError(err, "Could not attach that photo."));
    }
  };

  const attachmentError = pickError ?? attachments.error;
  const dockBottom = Math.max(18, insets.bottom + 10);

  return (
    <CoachScreen>
      <CoachHeader
        title="AI Agent"
        onBack={() => router.back()}
        onMore={() => setMenuVisible(true)}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
        <View style={styles.limitsBanner}>
          <MobileBadge3DIcon kind="credits" size={20} />
          <View style={styles.limitsCopy}>
            <View style={styles.limitsTopRow}>
              <Text style={styles.limitsLabel}>Daily Limits</Text>
              <Text style={styles.limitsCount}>Ready for AI Coach</Text>
            </View>
            <View style={styles.limitsTrack}>
              <View style={styles.limitsFill} />
            </View>
          </View>
        </View>

        <View style={styles.hero}>
          <CoachMascot size={130} halo />
          <Text style={styles.title}>
            Let&apos;s Unleash Your{"\n"}
            <Text style={styles.accent}>Skills With AI</Text>
          </Text>
          <Text style={styles.subcopy}>
            Turn skills into impact with AI built to unlock endless possibilities.
          </Text>
        </View>

        <View style={[styles.dockArea, { paddingBottom: dockBottom }]}>
          <Pressable
            onPress={() =>
              setInput(
                "Compare two approaches side by side and explain the tradeoffs cleanly: ",
              )
            }
            style={styles.featureStrip}
          >
            <MobileBadge3DIcon kind="sparkle" size={16} />
            <Text style={styles.featureStripText} numberOfLines={1}>
              Code Compare feature added to boost your workflow.
            </Text>
            <Text style={styles.featureStripCta}>Try</Text>
          </Pressable>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            {SUGGESTIONS.map((suggestion) => (
              <Pressable
                key={suggestion}
                onPress={() => setInput(suggestion)}
                style={styles.chip}
                accessibilityRole="button"
                accessibilityLabel={suggestion}
              >
                <Text style={styles.chipText}>{suggestion}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {attachmentError ? (
            <View style={styles.attachmentError}>
              <Text style={styles.attachmentErrorText}>{attachmentError}</Text>
              <Pressable
                onPress={() => {
                  setPickError(null);
                  attachments.clearError();
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Dismiss attachment error"
              >
                <Text style={styles.attachmentErrorDismiss}>Dismiss</Text>
              </Pressable>
            </View>
          ) : null}

          <CoachInputDock
            value={input}
            onChangeText={setInput}
            onSend={startChat}
            showMeta
            modelLabel={modelLabel}
            onModelPress={() => setModelPickerVisible(true)}
            onAdd={() => void pickFile()}
            onLink={() => void pickFile()}
            onImage={() => setPhotoVisible(true)}
            getToken={getToken}
            attachments={attachments.items.map((memory) => ({
              id: memory.id,
              label: memoryFileLabel(memory),
            }))}
            attachmentBusy={attachments.uploading}
            onRemoveAttachment={attachments.remove}
          />
        </View>
      </KeyboardAvoidingView>

      <CoachChatMenuSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onNewChat={() => {
          const memoryIds = attachments.ids;
          router.push({
            pathname: "/coach/chat",
            params: memoryIds.length
              ? { memoryIds: JSON.stringify(memoryIds) }
              : {},
          } as never);
        }}
        onHistory={() => setHistoryVisible(true)}
        onConnectors={() => setConnectorsVisible(true)}
        onSuggestions={() => setSuggestionsVisible(true)}
      />

      <ChatHistorySheet
        visible={historyVisible}
        activeConversationId={null}
        getToken={getToken}
        onClose={() => setHistoryVisible(false)}
        onOpen={async (conversationId) => {
          router.push({
            pathname: "/coach/chat",
            params: { conversationId },
          } as never);
        }}
      />

      <AgentToolsSheet
        visible={connectorsVisible}
        getToken={getToken}
        onClose={() => setConnectorsVisible(false)}
        onPrompt={openChat}
      />

      <SuggestPromptsSheet
        visible={suggestionsVisible}
        onClose={() => setSuggestionsVisible(false)}
        onPick={openChat}
      />

      <CoachModelPickerSheet
        visible={modelPickerVisible}
        selectedModel={selectedModel}
        onSelect={(model) => setSelectedModel(model.ref)}
        onClose={() => setModelPickerVisible(false)}
      />

      <CoachPhotoSheet
        visible={photoVisible}
        onCamera={() => void pickPhoto("camera")}
        onGallery={() => void pickPhoto("gallery")}
        onClose={() => setPhotoVisible(false)}
      />
    </CoachScreen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  limitsBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 20,
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE4E2",
  },
  limitsCopy: {
    flex: 1,
    gap: 5,
  },
  limitsTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  limitsLabel: {
    fontFamily: coachFont.bold,
    fontSize: 12,
    color: "#102024",
  },
  limitsCount: {
    fontFamily: coachFont.medium,
    fontSize: 11,
    color: "#0F766E",
  },
  limitsTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: "#E2EAE8",
    overflow: "hidden",
  },
  limitsFill: {
    width: "34%",
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#169C8E",
  },
  hero: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  title: {
    marginTop: 14,
    textAlign: "center",
    fontFamily: coachFont.bold,
    fontSize: 27,
    lineHeight: 33,
    letterSpacing: -0.5,
    color: "#102024",
  },
  accent: {
    color: "#128C81",
  },
  subcopy: {
    marginTop: 8,
    textAlign: "center",
    fontFamily: coachFont.regular,
    fontSize: 13,
    lineHeight: 19,
    color: "#52666A",
    maxWidth: 320,
  },
  featureStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: "#E4F5F2",
    borderWidth: 1,
    borderColor: "#B7DFD8",
  },
  featureStripText: {
    flex: 1,
    fontFamily: coachFont.medium,
    fontSize: 11.5,
    color: "#102024",
  },
  featureStripCta: {
    fontFamily: coachFont.bold,
    fontSize: 11.5,
    color: "#09363D",
  },
  dockArea: {
    paddingHorizontal: 20,
    paddingBottom: 18,
    gap: 10,
  },
  chips: {
    gap: 8,
    paddingRight: 12,
  },
  chip: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#C8D8D5",
  },
  chipText: {
    fontFamily: coachFont.medium,
    fontSize: 12,
    color: "#102024",
  },
  attachmentError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  attachmentErrorText: {
    flex: 1,
    fontFamily: coachFont.regular,
    fontSize: 11,
    lineHeight: 16,
    color: "#92400E",
  },
  attachmentErrorDismiss: {
    fontFamily: coachFont.semibold,
    fontSize: 11,
    color: "#92400E",
  },
});
