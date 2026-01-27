export enum AgendaEntryType {
    CONTACT = 'contact',
    ACCOUNT = 'account',
    ADDRESS = 'address',
    OTHER = 'other'
}

export interface AgendaEntry {
    id: string;
    type: AgendaEntryType;
    title: string;
    name?: string;
    phoneNumber?: string;
    email?: string;
    address?: string;
    mapsLocation?: string;
    username?: string;
    password?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}
