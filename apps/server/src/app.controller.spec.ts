import { Test, TestingModule } from '@nestjs/testing'
import { AppModule } from '../app.module'
import { ConfigModule, ConfigService } from '@nestjs/config'

describe('AppModule', () => {
  let module: TestingModule

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: ['.env.local', '../../.env', '.env'],
          ignoreEnvFile: process.env.NODE_ENV === 'test',
        }),
        AppModule,
      ],
    }).compile()
  })

  afterEach(async () => {
    if (module) {
      await module.close()
    }
  })

  describe('initialization', () => {
    it('should_be_defined_successfully_when_all_dependencies_resolved', async () => {
      // arrange & act
      const app = module.createNestApplication()

      // assert
      expect(app).toBeDefined()
    })

    it('should_load_config_service_successfully_when_module_initialized', async () => {
      // arrange & act
      const configService = module.get<ConfigService>(ConfigService)

      // assert
      expect(configService).toBeDefined()
    })
  })
})
