import React, { createContext, useContext, useEffect, useState } from 'react';
import { Button, LoadingButton, Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition, SectionMessage, Stack, Text } from '@forge/react';

/** The board's current error, so an open dialog can show it instead of hiding it behind the blanket. */
export const ErrorContext = createContext(null);

/** A modal with a title, a body and Cancel / confirm buttons. Renders nothing when `open` is false. */
export function Dialog({ open, title, onClose, onConfirm, confirmLabel, confirmAppearance = 'primary', loading = false, disabled = false, children }) {
  const boardError = useContext(ErrorContext);
  const [tried, setTried] = useState(false);
  useEffect(() => setTried(false), [open]);
  const error = tried ? boardError : null;
  const confirm = () => {
    setTried(true);
    return onConfirm();
  };
  return (
    <ModalTransition>
      {open && (
        <Modal onClose={onClose}>
          <ModalHeader>
            <ModalTitle>{title}</ModalTitle>
          </ModalHeader>
          <ModalBody>
            <Stack space="space.150">
              {error && (
                <SectionMessage appearance="error">
                  <Text>{error}</Text>
                </SectionMessage>
              )}
              {children}
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button appearance="subtle" onClick={onClose}>Cancel</Button>
            <LoadingButton appearance={confirmAppearance} isLoading={loading} isDisabled={disabled} onClick={confirm}>
              {confirmLabel}
            </LoadingButton>
          </ModalFooter>
        </Modal>
      )}
    </ModalTransition>
  );
}
