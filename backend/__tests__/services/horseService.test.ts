import { fetchStats, fetchHorses, createHorseRecord, updateHorseRecord, fetchHorseById } from '../../services/horseService';
import { prisma } from '../../prisma/client';

// Mock Prisma
jest.mock('../../prisma/client');

describe('Horse Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchStats', () => {
    it('should return stats for federation admin', async () => {
      const mockStats = {
        total: 10,
        draft: 2,
        submitted: 1,
        underReview: 2,
        approved: 4,
        rejected: 1,
      };

      (prisma.horse.count as jest.Mock).mockResolvedValue(10);
      (prisma.horse.count as jest.Mock).mockResolvedValueOnce(10); // total
      (prisma.horse.count as jest.Mock).mockResolvedValueOnce(2);  // draft
      (prisma.horse.count as jest.Mock).mockResolvedValueOnce(1);  // submitted
      (prisma.horse.count as jest.Mock).mockResolvedValueOnce(2);  // underReview
      (prisma.horse.count as jest.Mock).mockResolvedValueOnce(4);  // approved
      (prisma.horse.count as jest.Mock).mockResolvedValueOnce(1);  // rejected

      const stats = await fetchStats('FEDERATION_ADMIN', 1);

      expect(stats.total).toEqual(10);
    });

    it('should filter stats by club for club user', async () => {
      (prisma.horse.count as jest.Mock)
        .mockResolvedValueOnce(5)  // total
        .mockResolvedValueOnce(1)  // draft
        .mockResolvedValueOnce(1)  // submitted
        .mockResolvedValueOnce(1)  // underReview
        .mockResolvedValueOnce(2)  // approved
        .mockResolvedValueOnce(0); // rejected

      const stats = await fetchStats('CLUB_USER', 1);

      expect(stats.total).toEqual(5);
      // Verify club filter was applied
      expect(prisma.horse.count).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            club: expect.objectContaining({
              users: expect.objectContaining({
                some: expect.objectContaining({
                  id: 1,
                }),
              }),
            }),
          }),
        })
      );
    });
  });

  describe('fetchHorses', () => {
    it('should fetch horses with pagination', async () => {
      const mockHorses = [
        {
          id: 1,
          name: 'Test Horse',
          microchipId: '12345',
          status: 'APPROVED',
          club: { id: 1, name: 'Test Club' },
          healthRecords: [],
          documents: [],
          submissions: [],
        },
      ];

      (prisma.horse.findMany as jest.Mock).mockResolvedValue(mockHorses);
      (prisma.horse.count as jest.Mock).mockResolvedValue(1);

      const result = await fetchHorses('FEDERATION_ADMIN', 1, '', 20, 0);

      expect(result.horses).toHaveLength(1);
      expect(result.horses[0].name).toBe('Test Horse');
      expect(result.total).toBe(1);
    });

    it('should search horses by name', async () => {
      (prisma.horse.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.horse.count as jest.Mock).mockResolvedValue(0);

      await fetchHorses('FEDERATION_ADMIN', 1, 'Thunder', 20, 0);

      expect(prisma.horse.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              expect.objectContaining({ name: expect.objectContaining({ contains: 'Thunder' }) }),
            ]),
          }),
        })
      );
    });

    it('should respect pagination limits', async () => {
      (prisma.horse.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.horse.count as jest.Mock).mockResolvedValue(100);

      await fetchHorses('FEDERATION_ADMIN', 1, '', 20, 40);

      expect(prisma.horse.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 20,
          skip: 40,
        })
      );
    });
  });

  describe('createHorseRecord', () => {
    it('should create a horse record with DRAFT status', async () => {
      const payload = {
        microchipId: '12345',
        name: 'Test Horse',
        breed: 'Arabian',
        gender: 'STALLION',
        dateOfBirth: '2020-01-01',
        color: 'Bay',
        markings: 'White blaze',
        ownerName: 'Owner Name',
        clubId: 1,
        createdBy: 1,
      };

      const mockHorse = { id: 1, ...payload, status: 'DRAFT' };
      (prisma.horse.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.horse.create as jest.Mock).mockResolvedValue(mockHorse);

      const horse = await createHorseRecord(payload);

      expect(horse.status).toBe('DRAFT');
      expect(horse.microchipId).toBe('12345');
    });

    it('should prevent duplicate microchip IDs', async () => {
      const payload = {
        microchipId: '12345',
        name: 'Test Horse',
        breed: 'Arabian',
        gender: 'STALLION',
        dateOfBirth: '2020-01-01',
        color: 'Bay',
        markings: '',
        ownerName: 'Owner Name',
        clubId: 1,
        createdBy: 1,
      };

      (prisma.horse.findUnique as jest.Mock).mockResolvedValue({ id: 1, microchipId: '12345' });

      await expect(createHorseRecord(payload)).rejects.toThrow('A horse with this microchip ID already exists.');
    });
  });

  describe('updateHorseRecord', () => {
    it('should allow updating DRAFT horses', async () => {
      const mockHorse = {
        id: 1,
        status: 'DRAFT',
        clubId: 1,
        club: {
          users: [{ id: 1 }],
        },
      };

      const updatePayload = { name: 'Updated Name' };
      const mockUpdated = { ...mockHorse, ...updatePayload };

      (prisma.horse.findUnique as jest.Mock).mockResolvedValue(mockHorse);
      (prisma.$transaction as jest.Mock).mockResolvedValue(mockUpdated);

      const result = await updateHorseRecord(1, 'CLUB_USER', 1, updatePayload);

      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it('should reject updating APPROVED horses', async () => {
      const mockHorse = {
        id: 1,
        status: 'APPROVED',
        clubId: 1,
        club: {
          users: [{ id: 1 }],
        },
      };

      (prisma.horse.findUnique as jest.Mock).mockResolvedValue(mockHorse);

      await expect(updateHorseRecord(1, 'CLUB_USER', 1, {})).rejects.toThrow('Only draft or rejected horses can be edited.');
    });
  });

  describe('fetchHorseById', () => {
    it('should fetch horse with all relations', async () => {
      const mockHorse = {
        id: 1,
        name: 'Test Horse',
        microchipId: '12345',
        club: { id: 1, name: 'Test Club' },
        healthRecords: [],
        documents: [],
        submissions: [],
      };

      (prisma.horse.findUnique as jest.Mock).mockResolvedValue(mockHorse);

      const horse = await fetchHorseById(1);

      expect(horse?.id).toBe(1);
      expect(horse?.name).toBe('Test Horse');
      expect(prisma.horse.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1 },
          include: expect.objectContaining({
            club: true,
            healthRecords: true,
            documents: true,
            submissions: true,
          }),
        })
      );
    });
  });
});
