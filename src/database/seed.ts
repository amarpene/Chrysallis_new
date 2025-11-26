import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { Mission, MissionStatus } from '../entities/mission.entity';
import {
  MissionDetail,
  MissionDetailStatus,
} from '../entities/mission-detail.entity';
import { MissionReport } from '../entities/mission-report.entity';
import dataSource from '../config/typeorm.config';

async function seed() {
  console.log('🌱 Démarrage du seed de la base de données...');

  // Initialize DataSource
  if (!dataSource.isInitialized) {
    await dataSource.initialize();
  }

  const missionRepository = dataSource.getRepository(Mission);
  const missionDetailRepository = dataSource.getRepository(MissionDetail);
  const missionReportRepository = dataSource.getRepository(MissionReport);

  try {
    // Clear existing data
    console.log('🗑️  Suppression des données existantes...');
    await missionDetailRepository.query('DELETE FROM mission_details');
    await missionReportRepository.query('DELETE FROM mission_reports');
    await missionRepository.query('DELETE FROM missions');

    // Generate fake agents
    const agents = Array.from({ length: 20 }, () =>
      faker.person.fullName(),
    ).filter((value, index, self) => self.indexOf(value) === index);

    // Create missions
    console.log('📋 Création des missions...');
    const missions: Mission[] = [];
    const missionStatuses: MissionStatus[] = [
      MissionStatus.PLANNED,
      MissionStatus.IN_PROGRESS,
      MissionStatus.COMPLETED,
      MissionStatus.CANCELLED,
    ];

    for (let i = 0; i < 15; i++) {
      const startDate = faker.date.future();
      const endDate = faker.date.future({ refDate: startDate });
      const status = faker.helpers.arrayElement(missionStatuses);

      const mission = missionRepository.create({
        title: `Mission ${faker.word.adjective()} ${faker.word.noun()}`,
        status: status,
        agentReferent: faker.helpers.arrayElement(agents),
        startDate: status !== MissionStatus.PLANNED ? startDate : null,
        endDate:
          status === MissionStatus.COMPLETED ||
            status === MissionStatus.CANCELLED
            ? endDate
            : null,
      });

      missions.push(mission);
    }

    const savedMissions = await missionRepository.save(missions);
    console.log(`✅ ${savedMissions.length} missions créées`);

    // Create mission details
    console.log('📝 Création des détails de missions...');
    const missionDetails: MissionDetail[] = [];
    const detailStatuses: MissionDetailStatus[] = [
      MissionDetailStatus.PLANNED,
      MissionDetailStatus.IN_PROGRESS,
      MissionDetailStatus.COMPLETED,
      MissionDetailStatus.CANCELLED,
    ];

    for (const mission of savedMissions) {
      // Each mission can have 1-4 details
      const detailCount = faker.number.int({ min: 1, max: 4 });

      for (let i = 0; i < detailCount; i++) {
        const startDate = faker.date.future();
        const endDate = faker.date.future({ refDate: startDate });
        const status = faker.helpers.arrayElement(detailStatuses);

        const detail = missionDetailRepository.create({
          description: faker.lorem.paragraphs(
            faker.number.int({ min: 1, max: 3 }),
          ),
          status: status,
          agentAssignee: faker.helpers.arrayElement(agents),
          location: faker.location.city() + ', ' + faker.location.country(),
          startDate: status !== MissionDetailStatus.PLANNED ? startDate : null,
          endDate:
            status === MissionDetailStatus.COMPLETED ||
              status === MissionDetailStatus.CANCELLED
              ? endDate
              : null,
          missionId: mission.id,
        });

        missionDetails.push(detail);
      }
    }

    const savedDetails = await missionDetailRepository.save(missionDetails);
    console.log(`✅ ${savedDetails.length} détails de missions créés`);

    // Create mission reports
    console.log('📊 Création des rapports de missions...');
    const reports: MissionReport[] = [];

    // Create reports for completed missions
    const completedMissions = savedMissions.filter(
      (m) => m.status === MissionStatus.COMPLETED,
    );

    for (const mission of completedMissions) {
      // Each completed mission can have 1-3 reports
      const reportCount = faker.number.int({ min: 1, max: 3 });

      for (let i = 0; i < reportCount; i++) {
        const report = missionReportRepository.create({
          details: faker.lorem.paragraphs(
            faker.number.int({ min: 2, max: 5 }),
          ),
          agentWriter: faker.helpers.arrayElement(agents),
        });

        reports.push(report);
      }
    }

    // Also create some random reports
    const randomReportCount = faker.number.int({ min: 5, max: 10 });
    for (let i = 0; i < randomReportCount; i++) {
      const report = missionReportRepository.create({
        details: faker.lorem.paragraphs(
          faker.number.int({ min: 2, max: 5 }),
        ),
        agentWriter: faker.helpers.arrayElement(agents),
      });

      reports.push(report);
    }

    const savedReports = await missionReportRepository.save(reports);
    console.log(`✅ ${savedReports.length} rapports créés`);

    console.log('✨ Seed terminé avec succès!');
    console.log(`📊 Résumé:`);
    console.log(`   - Missions: ${savedMissions.length}`);
    console.log(`   - Détails de missions: ${savedDetails.length}`);
    console.log(`   - Rapports: ${savedReports.length}`);
  } catch (error) {
    console.error('❌ Erreur lors du seed:', error);
    throw error;
  } finally {
    await dataSource.destroy();
  }
}

// Run seed
seed()
  .then(() => {
    console.log('🎉 Seed complété!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Erreur fatale:', error);
    process.exit(1);
  });

