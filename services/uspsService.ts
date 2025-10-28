import { ValidatedAddress, ValidationResult, AddressInput } from '../types';

// This is a fake USPS address validation service for demonstration purposes.
// It simulates a modern API that returns success, error, or suggestions.

const FAKE_ADDRESS_DATABASE: ValidatedAddress[] = [
    {
        street1: '1600 Amphitheatre Pkwy',
        city: 'Mountain View',
        state: 'CA',
        zip5: '94043',
        zip4: '1351'
    },
    {
        street1: '1 Apple Park Way',
        city: 'Cupertino',
        state: 'CA',
        zip5: '95014',
        zip4: '2083'
    },
    {
        street1: '123 Main St',
        city: 'Dallas',
        state: 'TX',
        zip5: '75201',
        zip4: '1001'
    },
    {
        street1: '1125 Hammond Dr',
        street2: 'Ste 500',
        city: 'Sandy Springs',
        state: 'GA',
        zip5: '30328',
        zip4: '5254'
    },
    {
        street1: '1125 Hammond Drive', // A common variation
        street2: 'Suite 500',
        city: 'Sandy Springs',
        state: 'GA',
        zip5: '30328',
        zip4: '5254'
    }
];

// Simple normalization for better matching
const normalize = (str: string) => str.toLowerCase().replace(/[\.,]/g, '').replace('street', 'st').replace('drive', 'dr');

export const uspsService = {
    async validateAddress(address: AddressInput): Promise<ValidationResult> {
        return new Promise((resolve) => {
            setTimeout(() => {
                const normalizedInput = normalize(`${address.street1} ${address.city} ${address.state} ${address.zip}`);
                
                const perfectMatches = FAKE_ADDRESS_DATABASE.filter(dbAddr => 
                    normalize(`${dbAddr.street1} ${dbAddr.city} ${dbAddr.state} ${dbAddr.zip5}`) === normalizedInput
                );

                if (perfectMatches.length > 0) {
                    console.log('USPS Service: Found a perfect address match.');
                    resolve({ status: 'SUCCESS', address: perfectMatches[0] });
                    return;
                }

                const suggestions = FAKE_ADDRESS_DATABASE.filter(dbAddr => {
                    const normDbStreet = normalize(dbAddr.street1);
                    const normInputStreet = normalize(address.street1);
                    
                    const streetMatch = normDbStreet.includes(normInputStreet) || normInputStreet.includes(normDbStreet);
                    const zipMatch = dbAddr.zip5 === address.zip;
                    const cityMatch = normalize(dbAddr.city) === normalize(address.city);

                    return (streetMatch && zipMatch) || (streetMatch && cityMatch);
                }).slice(0, 2); // Return at most 2 suggestions

                if (suggestions.length > 0) {
                    console.log(`USPS Service: Found ${suggestions.length} potential matches.`);
                    resolve({ status: 'SUGGESTIONS', suggestions });
                    return;
                }
                
                console.error('USPS Service: Address validation failed for input:', address);
                resolve({ status: 'ERROR', message: 'Address could not be validated. Please check the address and try again.' });

            }, 700); // Simulate network delay
        });
    }
};