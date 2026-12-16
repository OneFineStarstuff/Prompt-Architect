// Web Crypto API module for WORM Audit Logging

export interface WormLogEntry {
  id: string;
  timestamp: number;
  eventType: 'DRILL_EXECUTION' | 'POLICY_VIOLATION' | 'MODEL_DRIFT' | 'OVERSIGHT_OVERRIDE' | 'CONTAINMENT_BREACH';
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'FATAL';
  actorId: string;
  actionDetails: any;
  cryptographicSignature?: string;
  pqcHashedState?: string;
}

export class CryptoWormService {
  private keyPair: CryptoKeyPair | null = null;

  async initialize() {
    if (!this.keyPair) {
      this.keyPair = await window.crypto.subtle.generateKey(
        {
          name: "ECDSA",
          namedCurve: "P-384",
        },
        true,
        ["sign", "verify"]
      );
    }
    return this.keyPair;
  }

  async hashPayload(payload: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(payload);
    const hashBuffer = await window.crypto.subtle.digest('SHA-384', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async signLogEntry(entry: Omit<WormLogEntry, 'cryptographicSignature' | 'pqcHashedState'>): Promise<WormLogEntry> {
    if (!this.keyPair) {
      await this.initialize();
    }
    
    const payloadString = JSON.stringify(entry);
    const hashedState = await this.hashPayload(payloadString);
    
    const encoder = new TextEncoder();
    const dataToSign = encoder.encode(hashedState);
    
    const signatureBuffer = await window.crypto.subtle.sign(
      {
        name: "ECDSA",
        hash: { name: "SHA-384" },
      },
      this.keyPair!.privateKey,
      dataToSign
    );
    
    const signatureArray = Array.from(new Uint8Array(signatureBuffer));
    const cryptographicSignature = btoa(String.fromCharCode.apply(null, signatureArray));
    
    return {
      ...entry,
      pqcHashedState: hashedState,
      cryptographicSignature
    };
  }
}

export const wormLogger = new CryptoWormService();
