
import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { BorrowRequestsService } from "./borrow-requests.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { BorrowStatus } from "../../generated/prisma/client";

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string
    role: string;
  };
}

@Controller("borrow-requests")
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}


@Get("mine")
findMine(@Req() req: AuthenticatedRequest) {
  return this.borrowRequestsService.findMine(req.user.userId);
}


  @Get()
  @UseGuards(RolesGuard)
  @Roles("LIBRARIAN")
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(req.user.userId, dto);
  }

  @Patch(":id/status")
  @UseGuards(RolesGuard)
  @Roles("LIBRARIAN")
  updateStatus(
    @Param("id") id: string,
    @Body("status") status: BorrowStatus,
  ) {
    return this.borrowRequestsService.updateStatus(id, status);
  }
}

