import { useState } from 'react';

import { useMascotChat } from '../logic/mascot/useMascotChat';
import { MascotChatSheet } from './MascotChatSheet';
import { MascotFab } from './MascotFab';

export function MascotOverlay() {
  const [open, setOpen] = useState(false);
  const {
    messages,
    mood,
    busy,
    sendMessage,
    confirmDraft,
    cancelDraft,
    clearChat,
  } = useMascotChat();

  return (
    <>
      <MascotFab mood={mood} onPress={() => setOpen(true)} />
      <MascotChatSheet
        visible={open}
        mood={mood}
        messages={messages}
        busy={busy}
        onClose={() => setOpen(false)}
        onSend={sendMessage}
        onConfirmDraft={confirmDraft}
        onCancelDraft={cancelDraft}
        onClear={clearChat}
      />
    </>
  );
}
