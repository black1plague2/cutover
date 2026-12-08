import React from 'react';
import { Button, LoadingButton, Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition } from '@forge/react';

/** A modal with a title, a body and Cancel / confirm buttons. Renders nothing when `open` is false. */
export function Dialog({ open, title, onClose, onConfirm, confirmLabel, confirmAppearance = 'primary', loading = false, disabled = false, children }) {
  return (
    <ModalTransition>
      {open && (
        <Modal onClose={onClose}>
          <ModalHeader>
            <ModalTitle>{title}</ModalTitle>
          </ModalHeader>
          <ModalBody>{children}</ModalBody>
          <ModalFooter>
            <Button appearance="subtle" onClick={onClose}>Cancel</Button>
            <LoadingButton appearance={confirmAppearance} isLoading={loading} isDisabled={disabled} onClick={onConfirm}>
              {confirmLabel}
            </LoadingButton>
          </ModalFooter>
        </Modal>
      )}
    </ModalTransition>
  );
}
