/// <reference types="cypress" />

import hkdf from "@panva/hkdf";
import { type JWTPayload, EncryptJWT } from "jose";

// Function logic derived from https://github.com/nextauthjs/next-auth/blob/main/packages/core/src/jwt.ts
async function getDerivedEncryptionKey(secret: string, salt: string) {
    return await hkdf(
        "sha256",
        secret,
        salt,
        `Auth.js Generated Encryption Key (${salt})`,
        32
    );
}

// Function logic derived from https://github.com/nextauthjs/next-auth/blob/main/packages/core/src/jwt.ts
export async function encode(
    token: JWTPayload,
    secret: string,
    salt: string
): Promise<string> {
    const maxAge = 30 * 24 * 60 * 60; // 30 days
    const encryptionSecret = await getDerivedEncryptionKey(secret, salt);
    return await new EncryptJWT(token)
        .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
        .setIssuedAt()
        .setExpirationTime(Math.round(Date.now() / 1000 + maxAge))
        .setJti("test")
        .encrypt(encryptionSecret);
}

Cypress.Commands.add("login", (userObj: JWTPayload) => {
    const cookieName = "authjs.session-token";
    
    // Use cy.session to cache the login state
    // The first argument is a unique ID for the session (here, the user email)
    cy.session(userObj.email as string, () => {
        // Generate and set a valid cookie from the fixture that next-auth can decrypt
        cy.wrap(null)
            .then(() => {
                return encode(userObj, Cypress.env("AUTH_SECRET"), cookieName);
            })
            .then((encryptedToken) =>
                cy.setCookie(cookieName, encryptedToken, {
                    domain: "localhost",
                    path: "/",
                    secure: false,
                    httpOnly: true,
                })
            );
    }, {
        validate() {
            cy.getCookie(cookieName).should('exist');
        }
    });
});

declare global {
    namespace Cypress {
        interface Chainable {
            login(userObj: JWTPayload): Chainable<void>
        }
    }
}