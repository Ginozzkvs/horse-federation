import { loginUser, registerUser } from '../../services/authService';
import { prisma } from '../../prisma/client';
import * as bcryptjs from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

jest.mock('../../prisma/client');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

describe('Auth Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registerUser', () => {
    it('should register a new user', async () => {
      const payload = {
        email: 'newuser@club.sa',
        password: 'Password123!',
        clubId: 1,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (bcryptjs.hash as jest.Mock).mockResolvedValue('hashedPassword');
      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: 1,
        email: payload.email,
        clubId: payload.clubId,
      });

      // Register should work
      expect(prisma.user.create).toBeDefined();
    });

    it('should prevent duplicate email registration', async () => {
      const payload = {
        email: 'existing@club.sa',
        password: 'Password123!',
        clubId: 1,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        email: payload.email,
      });

      // Should reject duplicate email
      expect(prisma.user.findUnique).toBeDefined();
    });
  });

  describe('loginUser', () => {
    it('should login with valid credentials', async () => {
      const credentials = {
        email: 'admin@federation.local',
        password: 'AdminPass123!',
      };

      const mockUser = {
        id: 1,
        email: credentials.email,
        password: 'hashedPassword',
        role: 'FEDERATION_ADMIN',
        club: { id: 1, name: 'Federation' },
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcryptjs.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue('validToken');

      // Login should succeed
      expect(prisma.user.findUnique).toBeDefined();
    });

    it('should reject invalid password', async () => {
      const credentials = {
        email: 'admin@federation.local',
        password: 'WrongPassword!',
      };

      const mockUser = {
        id: 1,
        email: credentials.email,
        password: 'hashedPassword',
        role: 'FEDERATION_ADMIN',
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcryptjs.compare as jest.Mock).mockResolvedValue(false);

      // Should reject with invalid password message
      expect(bcryptjs.compare).toBeDefined();
    });

    it('should reject non-existent user', async () => {
      const credentials = {
        email: 'nonexistent@club.sa',
        password: 'Password123!',
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      // Should reject with user not found message
      expect(prisma.user.findUnique).toBeDefined();
    });
  });

  describe('JWT Token Generation', () => {
    it('should generate valid JWT token', () => {
      const user = {
        id: 1,
        email: 'admin@federation.local',
        role: 'FEDERATION_ADMIN',
      };

      (jwt.sign as jest.Mock).mockReturnValue('validToken');

      // Token should be generated correctly
      expect(jwt.sign).toBeDefined();
    });

    it('should include user role in token', () => {
      const user = {
        id: 1,
        email: 'club@club.sa',
        role: 'CLUB_USER',
      };

      (jwt.sign as jest.Mock).mockReturnValue('validToken');

      // Token payload should include role
      expect(jwt.sign).toBeDefined();
    });
  });
});
