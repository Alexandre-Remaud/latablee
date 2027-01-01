import { authApi } from "./api"
import MailSent from "./MailSent"

type Props = { email: string; onChangeAddress: () => void }

/** Shown until the address of a new account is confirmed. */
export default function ConfirmationSent({ email, onChangeAddress }: Props) {
  return (
    <MailSent
      email={email}
      onResend={() => authApi.resendConfirmation(email)}
      onChangeAddress={onChangeAddress}
    >
      Ouvrez le lien reçu à cette adresse pour la confirmer, puis
      connectez-vous. Il est valable 24&nbsp;heures.
    </MailSent>
  )
}
