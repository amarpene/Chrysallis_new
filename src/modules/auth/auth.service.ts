import { Injectable, UnauthorizedException, ConflictException, Inject, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../../entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        private jwtService: JwtService,
        @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    ) { }

    async register(registerDto: RegisterDto) {
        const { username, password } = registerDto;

        // Vérifier si l'utilisateur existe déjà
        const existingUser = await this.userRepository.findOne({ where: { username } });
        if (existingUser) {
            throw new ConflictException('Nom d\'utilisateur déjà utilisé');
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);

        // Créer l'utilisateur
        const user = this.userRepository.create({
            username,
            password: hashedPassword,
            role: UserRole.AGENT,
            isActive: true,
        });

        await this.userRepository.save(user);

        this.logger.log(`✅ Utilisateur créé: ${username}`, 'AuthService');

        // Générer le token
        const token = this.jwtService.sign({
            sub: user.id,
            username: user.username,
            role: user.role,
        });

        return {
            access_token: token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
            },
        };
    }

    async login(loginDto: LoginDto) {
        const { username, password } = loginDto;

        // Trouver l'utilisateur
        const user = await this.userRepository.findOne({ where: { username } });
        if (!user) {
            throw new UnauthorizedException('Identifiants invalides');
        }

        // Vérifier le mot de passe
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Identifiants invalides');
        }

        // Mettre à jour lastLogin
        user.lastLogin = new Date();
        await this.userRepository.save(user);

        this.logger.log(`✅ Connexion réussie: ${username}`, 'AuthService');

        // Générer le token
        const token = this.jwtService.sign({
            sub: user.id,
            username: user.username,
            role: user.role,
        });

        return {
            access_token: token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
            },
        };
    }

    async validateUser(userId: string) {
        return this.userRepository.findOne({ where: { id: userId } });
    }
}
