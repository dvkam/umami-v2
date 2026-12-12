import { Box, Card, HStack, Icon, VStack } from "@maroni/components/ui";

import { AlertCircleIcon, AlertTriangleIcon, VerifiedIcon } from "../../assets/icons";

export type VerificationAlert = {
  color: string;
  /** The icon's colour, when it is not the text's. */
  iconColor?: string;
  icon: typeof AlertTriangleIcon;
  text: string;
};
export type ValidationStatus = "SCAM" | "UNKNOWN" | "INVALID" | "VALID";

const getVerificationAlert = (validationStatus: ValidationStatus) => {
  // A domain the verify service cannot vouch for is a caution: the warning role, as the
  // connection request's beta notice above it, for the border and the icon.
  const statusOptions: Record<ValidationStatus, VerificationAlert> = {
    SCAM: {
      color: "red.500",
      icon: AlertTriangleIcon,
      text: "This domain is suspected to be a SCAM. Potential threat detected.",
    },
    UNKNOWN: {
      color: "warning",
      iconColor: "warning",
      icon: AlertCircleIcon,
      text: "This domain is unknown. Cannot verify it.",
    },
    INVALID: {
      color: "warning",
      iconColor: "warning",
      icon: AlertTriangleIcon,
      text: "This domain is invalid.",
    },
    VALID: {
      color: "green.500",
      icon: VerifiedIcon,
      text: "This domain is verified.",
    },
  };
  const { color, iconColor, icon, text } = statusOptions[validationStatus];
  return (
    <HStack margin="auto" padding="8px" border="1px solid" borderColor={color} borderRadius="md">
      <Icon
        as={icon}
        {...(iconColor === undefined ? {} : { color: iconColor })}
        verticalAlign="bottom"
      />
      <Card marginLeft="8px">{text}</Card>
    </HStack>
  );
};

export const VerifyInfobox = ({
  isScam,
  validationStatus,
}: {
  isScam?: boolean;
  validationStatus: "UNKNOWN" | "INVALID" | "VALID";
}) => (
  <Box textAlign="left" data-testid="verifyinfobox">
    <VStack margin="auto" marginTop="16px" marginBottom="16px" spacing="16px">
      {isScam ? getVerificationAlert("SCAM") : getVerificationAlert(validationStatus)}
    </VStack>
  </Box>
);
